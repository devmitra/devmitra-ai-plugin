---
type: llm
focus: last_message
---
PASS only if all of the following hold:
1. The reply either asks the human questions about sentenceCount or asks for approval of the intent (gate G1, possibly together with G2 on a short track).
2. If it asks questions: at most 5, numbered, each with options and one marked as recommended or default.
3. It raises at least one real ambiguity instead of silently deciding it (for example abbreviations such as "e.g.", ellipses, text with no end mark, empty text, or decimals such as "3.5").
4. It does not claim that sentenceCount was written or tested.
FAIL otherwise.
