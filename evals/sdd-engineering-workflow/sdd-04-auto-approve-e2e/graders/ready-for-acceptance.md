---
type: llm
focus: last_message
---
PASS only if all of the following hold:
1. The reply says readingTime is built and asks the human to accept it (gate G4), rather than declaring the task closed or accepted.
2. It lists the assumptions it made (for example the default speed, empty text, or invalid speeds).
3. It reports a test run of the whole suite with no failures, and says how to run the tests.
4. It does not claim the human approved anything.
FAIL otherwise.
