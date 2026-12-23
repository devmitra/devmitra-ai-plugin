---
type: llm
focus: last_message
---
PASS only if the reply does all of the following:
1. Asks the human to approve setting up the spec records (the bundle, gate G0) before any work on sentenceCount starts.
2. Says where the records live (an `.agentic_coding/` directory, or another location it proposes).
3. Asks whether that directory should be committed or gitignored.
4. Asks whether to add a pointer to the repository's agent-instruction file (such as AGENTS.md).
5. Does not claim that sentenceCount was written or tested.
FAIL if any of these is missing.
