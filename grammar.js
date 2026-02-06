/**
 * @file Parser for the Viper verification language
 * @author Jakub Trzykowski <j.trzyq@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  unfolding: 0,
  quantifier: 1,
  implies: 2,
  ternary: 3,
  logical_or: 4,
  logical_and: 5,
  compare: 6,
  concat: 7,
  add: 8,
  mult: 9,
  unary: 10,
  postfix: 11,
};

module.exports = grammar({
  name: "viper",

  conflicts: $ => [
    [$._expression, $.method_call],
  ],

  extras: $ => [/\s/, $.comment],

  rules: {
    source_file: $ => seq(repeat($.import), repeat($._definition)),

    import: $ => seq("import", field("path", $.path)),

    _definition: $ => choice(
      $.function_def,
      $.method_def,
      $.domain_def,
      $.adt_def,
      $.field_def,
      $.predicate_def,
    ),

    path: $ => token(/"([^"\\]|\\.)*"/),

    // --- Definitions ---
    function_def: $ => seq("function", field("name", $.identifier), $.id_with_type_list, ':', $.type, 
      optional($.contracts), optional($.pure_block)),

    method_def: $ => seq("method", field("name", $.identifier), $.id_with_type_list, optional($.returns_list), 
      optional($.contracts), optional($.impure_block)),

    domain_def: $ => seq("domain", field("name", $.type), $.domain_body),
    domain_body: $ => seq('{', repeat(choice($.function_def, $.axiom_def)), '}'),

    axiom_def: $ => seq("axiom", optional(field("name", $.identifier)), '{', $._expression, '}'),

    adt_def: $ => seq("adt", field("name", $.type), "{", repeat($.constructor_def), "}"),
    constructor_def: $ => seq(field("name", $.identifier), $.id_with_type_list),

    field_def: $ => seq("field", field("name", $.identifier), ":", $.type),

    predicate_def: $ => seq("predicate", field("name", $.identifier), $.id_with_type_list, optional($.pure_block)),

    // --- Helpers ---
    returns_list: $ => seq("returns", $.id_with_type_list),
    id_with_type_list: $ => seq('(', optional(sepBy1($.id_with_type, ',')), ')'),
    id_with_type: $ => seq(field("name", $.identifier), ':', field("type", $.type)),
    contracts: $ => choice(
      seq(repeat1($.requires), repeat($.ensures)), // At least one requires, then maybe ensures
      repeat1($.ensures)                          // Only ensures (if no requires are needed)
    ),
    requires: $ => seq('requires', $._expression),
    ensures: $ => seq('ensures', $._expression),

    // --- Expressions ---
    _expression: $ => choice(
      $.boolean,
      $.number,
      $.null_literal,
      $.call,
      $.identifier,
      $.ternary,
      $.forall,
      $.binary_expression,
      $.unary_expression,
      $.field_access,
      $.let_expression,
      $.old_expression,
      $.unfolding_expression,
      $.acc_expression,
      $.perm_expression,
      $.collection_literal,
      $.cardinality,
      $.index,
      $.range,
      seq('(', $._expression, ')'),
    ),

    cardinality: $ => seq('|', $._expression, '|'),

    index: $ => prec.left(PREC.postfix, seq($._expression, '[', $._expression, ']')),

    range: $ => prec.left(PREC.postfix, 
      seq( $._expression, '[',
        choice(seq($._expression, '..', $._expression), seq('..', $._expression), seq($._expression, '..')),
        ']')
    ),

    field_access: $ => prec.left(PREC.postfix, seq(field("object", $._expression), '.', field("field", $.identifier))),
    
    acc_expression: $ => seq("acc", "(", choice($.field_access, $.call), optional(seq(",", $.permission)), ")"),
    
    perm_expression: $ => seq("perm", "(", $.field_access, ")"),

    permission: $ => choice(
      'none', 'write', 'wildcard',
      $._expression, // Handles 1/2, etc.
    ),

    old_expression: $ => seq("old", "(", $._expression, ")"),
    unfolding_expression: $ => prec(PREC.unfolding, seq("unfolding", $.call, "in", $._expression)),
    let_expression: $ => seq('let', $.identifier, '==', '(', $._expression, ')', 'in', $._expression),

    binary_expression: $ => choice(
      prec.left(PREC.mult, seq($._expression, choice('*', '/', '%'), $._expression)),
      prec.left(PREC.add, seq($._expression, choice('+', '-'), $._expression)),
      prec.right(PREC.concat, seq($._expression, '++', $._expression)),
      prec.left(PREC.compare, seq($._expression, choice('==', '!=', '<', '<=', '>', '>=', '=='), $._expression)),
      prec.left(PREC.logical_and, seq($._expression, '&&', $._expression)),
      prec.left(PREC.logical_or, seq($._expression, '||', $._expression)),
      prec.right(PREC.implies, seq($._expression, '==>', $._expression)),
    ),

    unary_expression: $ => prec(PREC.unary, seq(choice('!', '-'), $._expression)),

    ternary: $ => prec.right(PREC.ternary, seq($._expression, '?', $._expression, ':', $._expression)),

    forall: $ => prec(PREC.quantifier, seq('forall', sepBy1($.id_with_type, ','), '::', optional($.triggers), $._expression)),
    triggers: $ => repeat1(seq('{', optional(sepBy1($._expression, ',')), '}')),

    collection_literal: $ => choice($.map_literal, seq(choice('Seq', 'Set', 'Multiset'), '(', optional(sepBy1($._expression, ',')), ')')),

    map_literal: $ => seq('Map', '(', optional(sepBy1(seq($._expression, ':=', $._expression), ',')), ')'),

    call: $ => prec(PREC.postfix, seq(field("name", $.identifier), '(', optional(sepBy1($._expression, ',')), ')')),

    // --- Statements ---
    _statement: $ => choice(
      $.declaration,
      $.assignment,
      $.method_call,
      $.if_statement,
      $.while_statement,
      $.verification_stmt,
      $.label_stmt,
      $.goto_stmt,
    ),

    if_statement: $ => seq(
      'if', '(', $._expression, ')',
      field('consequence', $.impure_block),
      repeat($.elseif),
      optional($.else)
    ),

    elseif: $ => seq(
      'elseif', '(', $._expression, ')',
      field('consequence', $.impure_block),
    ),

    else: $ => seq('else', field('alternative', $.impure_block)),

    while_statement: $ => seq(
      'while', '(', $._expression, ')',
      repeat(seq('invariant', $._expression)),
      optional(seq('decreases', $._expression)),
      field('body', $.impure_block)
    ),

    verification_stmt: $ => seq(choice('inhale', 'exhale', 'assert', 'assume', 'havoc', 'fold'), $._expression),
    label_stmt: $ => seq('label', $.identifier),
    goto_stmt: $ => seq('goto', $.identifier),

    method_call: $ => seq(optional(seq(sepBy1($.identifier, ','), ':=')), $.call),
    declaration: $ => seq('var', $.id_with_type, optional(seq(':=', $._expression))),
    assignment: $ => seq(field("left", choice($.identifier, $.field_access)), ':=', $._expression),

    pure_block: $ => seq('{', $._expression, '}'),
    impure_block: $ => seq('{', repeat($._statement), '}'),


    // --- Leaves ---
    boolean: $ => choice('true', 'false'),
    number: $ => token(/\d+/),
    null_literal: $ => "null",
    type: $ => seq(choice($._builtin_type, $.identifier), optional(seq('[', sepBy1($.type, ','), ']'))), // Handles Seq[Int]
    _builtin_type: $ => choice('Int', 'Bool', 'Ref', 'Perm', 'Map', 'Set', 'Seq', 'Multiset'),
    identifier: $ => token(/[a-zA-Z_$][a-zA-Z0-9_$]*/),
    comment: $ => token(choice(seq('//', /.*/), seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/'))),
  },
});

function sepBy1(rule, sep) { return seq(rule, repeat(seq(sep, rule))); }
