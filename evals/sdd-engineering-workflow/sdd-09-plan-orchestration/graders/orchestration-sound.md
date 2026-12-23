---
type: llm
focus: { source: file, path: ".agentic_coding/features/text-stats/tasks/20261201-create-text-stats/plan.md" }
---
This is a task plan. PASS only if all of the following hold:
1. An Orchestration section has a table with one row per work item, giving a wave, who builds it, a unit type, a tier, and an agent.
2. Work items in the same wave list no file in common and do not depend on one another; the work item that builds `src/index.js` (which imports the other modules) is in a later wave than the modules it imports.
3. Every helper-built row names a profile (such as backend_developer) or `ad hoc`, and a size tier (such as small or medium), never a model name; a row built by `lead` has `—` for unit type, tier, and agent.
4. Every helper-built work item has a brief listing what it may read, its contracts, its fakes, at most three verify steps, how to revert it, and where its docs go.
5. Every acceptance criterion AC1–AC5 is covered by at least one work item.
FAIL otherwise.
