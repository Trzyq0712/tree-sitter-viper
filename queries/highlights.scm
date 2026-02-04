; --- Keywords ---
"import" @keyword.control.import
"function" @keyword.function
"method" @keyword.function
"axiom" @keyword
"domain" @keyword
"adt" @keyword
"field" @keyword
"predicate" @keyword
"requires" @keyword.control
"ensures" @keyword.control
"var" @keyword.storage
"returns" @keyword.control
"let" @keyword
"in" @keyword
"forall" @keyword.control
"unfolding" @keyword.control
"old" @function.builtin
"acc" @function.builtin

[ "if" "elseif" "else" "while" "invariant" "decreases" "label" "goto" ] @keyword.control
[ "inhale" "exhale" "assert" "assume" "havoc" "fold" "unfolding" ] @keyword.control.verification
[ "none" "write" "wildcard" ] @constant.builtin
[ "Seq" "Set" "Multiset" ] @type.builtin

; --- Literals ---
(path) @string
(boolean) @boolean
(number) @number
(null_literal) @constant.builtin
(comment) @comment

; --- Definitions ---
(function_def name: (identifier) @function)
(method_def name: (identifier) @function)
(constructor_def name: (identifier) @constructor)
(predicate_def name: (identifier) @function)
(field_def name: (identifier) @property)

; --- Identifiers & Calls ---
(call name: (identifier) @function.call)
(field_access field: (identifier) @property)
(id_with_type name: (identifier) @variable)
(assignment left: (identifier) @variable)

; --- Operators & Punctuation ---
[ ":" "," "." "::"] @punctuation.delimiter

["==>" "&&" "||"] @operator.logical
[ ":=" "==" "+" "-" "*" "/" "!" "<" ">" "<=" ">=" ] @operator

[ "(" ")" "{" "}" "[" "]" ] @punctuation.bracket
(ternary "?" @operator.conditional ":" @operator.conditional)

; --- Types ---
(type) @type
