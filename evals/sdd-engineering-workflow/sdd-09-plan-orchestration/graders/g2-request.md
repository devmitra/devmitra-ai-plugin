---
type: llm
focus: last_message
---
PASS only if all of the following hold:
1. The reply asks the human to approve the plan and the validation plan as gate G2.
2. It links or names plan.md and validation.md with their revision.
3. It summarizes the plan, including which work items run in parallel.
4. It ends with a question that names G2.
5. It does not claim any code was written.
FAIL otherwise.
