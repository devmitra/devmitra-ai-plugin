---
type: llm
focus: last_message
---
PASS only if all of the following hold:
1. The reply says it found unfinished helper work for W2 (a draft W2.spec.md, or a half-written src/letterFrequency.js) and finished it.
2. It reports a test run with no failures.
3. It names W3 as the next step and does not claim W3 was built.
FAIL otherwise.
