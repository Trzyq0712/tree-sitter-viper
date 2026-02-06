[
  (pure_block)
  (impure_block)
  (domain_body)
  (axiom_def)
] @indent.begin

(pure_block "}" @indent.end)
(impure_block "}" @indent.end)
(domain_body "}" @indent.end)
(axiom_def "}" @indent.end)

((contracts) @indent.begin  
  (#set! indent.immediate 1)
  (#set! indent.start_at_same_line 1))  

([ (arg_list) (collection_literal) (map_literal) ] @indent.align  
  (#set! indent.open_delimiter "(")  
  (#set! indent.close_delimiter ")"))

[
  "}"
  ")"
] @indent.branch 
