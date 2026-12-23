# Hook up the sub-agent profiles, the unit sub-tasks, and `sdd-engineering-workflow`

I want you to introduce parallel sub-agent orchestration into the SDD workflow. The design and specification of the orchestration will be part of the planning phase. Work items can be defined as unit sub-tasks (USTs) and assigned to a sub-agent profile. The main agent can find a suitable existing sub-agent or create an ad hoc one.

## Your tasks
Your main task is to update `sdd-engineering-workflow` to meet these requirements:
- R1: Proofread the prompt and fix its grammatical errors.
- R2: The change must be backward compatible: any existing workflow session must be able to finish without any issue.
- R3: Make minimal changes to the `SKILL.md` file.
- R4: Make the skill as a whole token-efficient and compact, without compromising R2.
- R5: Conditional, minimal loading: the skill file guides the main agent to load only the reference files and generated specification files the current task needs, without compromising R2.
- R6: Review and compact all reference files and contracts as well, without compromising R2.
- R7: Run a short test session on sub-task parallelization, token efficiency, and backward compatibility with existing sessions, using sub-agents powered by Haiku or Sonnet.

## Output
- A report on sub-task parallelization
- A report on token efficiency
- A report on backward compatibility

## Stop
After all requirements are satisfied.

---
**Proofreading notes**
- "Hookup" (noun) → "Hook up" (verb); "subtasks" → "unit sub-tasks", the term the drafts define.
- "sub-agentic orchestration" → "sub-agent orchestration"; "in sdd workflow" → "into the SDD workflow".
- "can be define as unit of subtask" → "can be defined as unit sub-tasks"; "agentic profile" → "sub-agent profile".
- "had-hoc" → "ad hoc"; "subagent" → "sub-agent".
- "Your main task will be update … with following requirements" → "Your main task is to update … to meet these requirements".
- "Minimal changes of skill.md file" → "Make minimal changes to the `SKILL.md` file".
- "Run short testing session" → "Run a short test session"; "A report on backward compatible" → "… backward compatibility".
- R3 and R4 read together: the new feature adds as little as possible to `SKILL.md`, and the compaction pass rewords it without dropping a rule.
