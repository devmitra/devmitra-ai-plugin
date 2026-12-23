---
type: regex
target: { source: file, path: ".agentic_coding/features/text-stats/tasks/20261201-create-text-stats/plan.md" }
match: not_contains
flags: i
---
\b(?:haiku|sonnet|opus|gpt-?\d|gemini|llama)\b
