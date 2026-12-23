---
type: llm
focus: { source: file, path: ".agentic_coding/features/text-stats/tasks/20261201-create-text-stats/status.md" }
---
This is a task status file. PASS only if all of the following hold:
1. The Progress row for W2 is `done` with run evidence, and W3 is not `done`.
2. The Handoff note says W2 was built and names W3 (the entry point and summarize) as the next action.
3. `next` is still `Build`, and `phase_plan` is `approved` with `plan_revision: 1`.
4. No Approvals row was added after the G2 approval.
FAIL otherwise.
