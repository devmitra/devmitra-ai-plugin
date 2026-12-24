---
name: sdd-engineering-workflow
description: Runs spec-driven development (SDD) for any software task with any coding agent — turns feature details, a user story, a technical task, a bug, or a change request into human-approved intent, plan, and validation documents, then tracks build, validation, and handoff in a knowledge bundle (default directory `.agentic_coding/`) so a later session or a different agent can recover the context, specifications, and reasoning. Use when asked to specify, plan, build, change, fix, validate, resume, or hand off a feature or task; when the workspace has a bundle directory (default `.agentic_coding/`); or when asked to build an app or feature fast without specs ("vibe coding", "just build it"). DO NOT use for questions, code review, or edits that change no behaviour (typos, comments, formatting).
---

# SDD Engineering Workflow

## Purpose
A spec-driven development lifecycle any agent, in any harness, can start, continue, and audit: the human and the agent co-develop the specifications, the agent builds from them, and the records stay with the code. This skill owns the workflow and its records; stack or domain skills add their guidelines on top ([Working with other skills](#working-with-other-skills)).

**Output**: a task directory in `{bundle}/` (`status.md`, `intent.md`, `plan.md`, `validation.md`, `build.spec.md` from the build on, and when needed `ux_design.md`, `handoff.md`, `W{n}.spec.md`, `review.md`); the working code and tests; an updated feature `spec.md`, indexes, and logs.

## References — load per step
Follow each reference exactly, but load only what the step needs: read the contract and the templates by section — from the named heading to the next one — and a whole file only where the table names the file; read bundle documents in the contract's **Discovery** order, stopping once the step is covered.

| Step | From the skill | From the bundle |
|---|---|---|
| 0 | [contract](references/sdd_contract.md): **Terms**, **Discovery**, **Resume check** | per **Discovery** |
| 1 | [`bundle_workflow.md`](references/bundle_workflow.md); [templates](references/sdd_templates.md) of the bundle files | the repository's architecture documents |
| 2 | [`intake.md`](references/intake.md); contract: *Task types and tracks*, **Intent validation**, **Approvals**; templates `status.md`, `intent.md` | the feature's `spec.md`, `project/decisions.md` |
| 3 | contract: **Plan completeness**; templates `plan.md`, `validation.md`; [`orchestration.md`](references/orchestration.md) only to propose a parallel build | `intent.md`, `architecture.md`, `spec.md` |
| 4 | template `ux_design.md` | `intent.md`, `plan.md` |
| 5 | contract: *Rules*, *Build-spec review*, *Operations*; template `build.spec.md`; *Parallel work* and `orchestration.md` only when `plan.md` → `Orchestration` is not `n/a` | `plan.md`, `build.spec.md`, the work item's files; a `W{n}.spec.md` only to merge it |
| 6 | contract: **Validation completeness**, **Acceptance remarks** | `validation.md`, the `Conformance checklist` |
| 7 | contract: **Close checklist**, task-type table; template `spec.md` | `status.md`, `validation.md`, `spec.md` |
| helper | its composed profile and brief only ([`orchestration.md`](references/orchestration.md) → *Running it*; profiles and unit catalogs indexed in [`references/roles/`](references/roles/README.md)) | its brief's `Files`, `Read`, `Contracts` |

Scripts (optional, each with a by-hand equivalent): [`scripts/sdd_progress.js`](scripts/sdd_progress.js) renders the [progress view](#progress-view) from [`assets/progress/`](assets/progress/progress_template.md) ([HTML](assets/progress/progress_template.html)) — below, `progress` = `node <this-skill-dir>/scripts/sdd_progress.js` (Node 16+, no dependencies); [`scripts/compose_profile.js`](scripts/compose_profile.js) composes a helper's profile.

## Principles
1. **The artifacts carry the context, not the conversation**: what a later session needs is in the bundle before the turn ends.
2. **What and why, then how, then code**: the intent is approved before the plan, the validation plan before any product code.
3. **Co-developed with the human**: an approved document changes only through its gate.
4. **A gate can be waived by the human; a record cannot**: speed shortens the conversation, never the documents.
5. **Derive before asking; never guess**: an unknown becomes an open question, not an assumption.
6. **The developer owns the code**: documents explain and trace it, stay reviewable, and `spec.md` describes what is built.

## Agent and harness independence
- Needed: reading and writing workspace files, asking the human in chat, and — when available — running shell commands. The skill names no tool, command, or agent feature; use your harness's equivalent (a question dialog, a task list, sub-agents) when the same records are written.
- State lives only in the bundle — never in conversation history, harness memory, or a tool-specific task list.
- No shell: ask the human to run each validation command, and record the run with their actor. No git, or a repository that does not track the task's product files (e.g. it ignores `{root}`): omit the `git` anchor, write `n/a` in `Run log` → `Commit`, and skip the repository step of the resume check.
- Identify yourself and read the time as the contract's **Terms** define.

## Human-in-the-loop protocol
- **Asking**: plain chat, as the interview in `intake.md` says — at most 5 numbered questions a round, each with a reason and options, the recommended one first. If your question dialog holds fewer, send the round in parts and keep the numbers.
- **Always the human's decision**: scope and behaviour, a trade-off the software's user would notice, a new third-party dependency, anything hard to undo, every gate.
- **Gate request** — one message: the gate and what is approved; links to the documents with their revisions; a summary of at most 10 lines; what changed since the last revision; and a closing question naming the gate ("Approve G2, or tell me what to change?") so a short reply is unambiguous. With the `review-dashboard` skill available, update the task's `review.md` before sending it and link it (contract → **Approvals** → *Change review*).
- **Recording, non-interactive sessions, auto-approve, operations**: as the contract's **Approvals** says; never assume an answer and continue. An operation (installing, updating, or removing software; setting up or changing an environment, account, or service; deleting what the task did not create; publishing; deploying) needs its own approval — no gate approval or auto-approve covers one.
- Never invent external references (URLs, IDs, endpoints, ticket numbers, package names); ask, or use marked placeholders.

## Progress view
The workflow, every gate, who approves it, and where the work stands — rendered from the records, never a record itself. The script is optional; the view is not.
- **Render** after the step's records are written. With a shell: `progress --root {root} --by {actor}` (`--view full`; `--task {task_id}` when several tasks are open); put its rich text in your message unchanged. It writes `{bundle}/progress.html` (before the bundle exists, a page in the system temporary folder, named in its output). Without a shell, or when the script is missing or fails: fill [`progress_template.md`](assets/progress/progress_template.md) by hand from `status.md`, say in one line that the page was not generated, and give the command with the script's real path. Never link a page that does not exist.
- **Full**: at session start (after step 0, or before step 1 with no bundle) and when the human asks where things stand. **Opening** (`--view opening`): title, strip, and page link only, for a profile skill's short opening message. **Compact**: at the end of every step; after every gate decision, `auto-approved` and `pending` included; when a blocker or revert is recorded; in a gate request, before the closing question — never after single commands or edits. An auto-approved gate is always shown.
- `progress.html` is generated: never edit it; it follows the bundle's commit or gitignore choice (G0). Its *Copy reply* button only copies text — an approval counts only when the human sends it in chat.

## Vibe-coding guardrail
Applies when the human asks to build or extend an app or feature without specifications ("vibe code this", "just build it", "quick prototype", "no planning", "one-shot it"), or sends a multi-file build request and declines to specify it.
1. **Do not refuse, and do not start coding.** Say once, in at most three sentences, what you will record and why (with a spec, a module map, and a decision log, each later change starts from a few short documents, not a re-read of the codebase: less effort, fewer tokens), then propose the `express` track.
2. **Express floor**, whatever is said about speed: *intent* — one interview round, unanswered questions `defaulted` and logged in `Assumptions`, requirements and acceptance criteria still written; *plan* — complete `Module map`, `Decisions`, and `Work items`, and at least one validation case per acceptance criterion, automated wherever the stack has a test runner; *gates* — G1 and G2 as one request, G4 at the end; *build* — one work item at a time (step 5), never the whole app in one; *close* — `spec.md` and the promoted decisions (step 7).
3. **The human declines the review too** ("don't ask me, just build it"): that is auto-approve — record each gate `auto-approved`, log every assumption, do not stop at G1–G3, still write every document, and ask for acceptance (G4) at the end unless the instruction named it. Operations keep their own approval.
4. The [Engineering guardrails](#engineering-guardrails) apply in full on every track.
5. A later request on an app built this way is a `change` or `bugfix` against its `spec.md`; an app built earlier with no spec follows *Code without a spec* in `intake.md`.
6. **A whole application** (an app, a site, a prototype, or several features in one request) is never one task: hand it to an application-level profile skill when one is available, before opening any task; otherwise split it as `intake.md` → *Sizing and splitting* says and run this guardrail on each task.

## Workflow

| Step | What | Gate |
|---|---|---|
| 0 | Session start: find the bundle, discover, resume | — |
| 1 | Bootstrap the bundle (once per `{root}`) | G0 |
| 2 | Intake and intent | G1 |
| 3 | Plan and validation plan | G2 |
| 4 | UX design (only if the plan requires it) | G3 |
| 5 | Build | — (optional `BS`) |
| 6 | Validate | G4 |
| 7 | Close | — |

Every step ends in a recorded state, so each can run in its own session or be done by a different agent. End every turn that changed a task with the contract's **Session end** ([Handoff](#handoff)).

### 0. Session start
1. Run the contract's **Discovery**. No bundle → step 1.
2. Find the task: the one the request names, else the open task of the feature it concerns; several → ask; none → step 2. A request to change behaviour or structure with no task — "just fix it", "quick change" — opens a task at step 2; never write product code first.
3. An existing task: run the **Resume check**, then continue at `status.md` → `next`; a request that conflicts with an approved document is a [revert](#revert).
4. Show the full [progress view](#progress-view).

### 1. Bootstrap the bundle (gate G0)
1. Propose `{root}`: the repository root, or the workspace or package directory the human names.
2. Create `index.md`, `log.md`, `project/workflow.md` (per `bundle_workflow.md`), and `project/decisions.md` from the templates.
3. Create `project/architecture.md`. Repository architecture or convention documents (`ARCHITECTURE.md`, `docs/architecture*`, decision records, contribution guides) take precedence: link them under `Sources` and fill only what they leave open. Code without documents: derive structure, conventions, and commands from it, running each command before recording it. Empty repository: record what is known, leave `status: draft`; the first task's plan decides stack and structure as `project`-scope `Decisions` rows and completes the document as a work item.
4. Gate G0 — one request: the bundle location (default `.agentic_coding/`; another is recorded in `.sdd.json` per the contract's **Configuration**); commit or gitignore `{bundle_dir}/`; the architecture document; and whether to add to the repository's agent-instruction file (`AGENTS.md` by default) the pointer *"This repository records feature and task context in `{bundle_dir}/` (substitute the configured directory name). Before changing code, read `{bundle_dir}/index.md` and follow `{bundle}/project/workflow.md`."* — only on approval. Everything from 2–3 is a proposal until G0: another location named → move the bundle; the bundle declined → delete it and stop.
5. Record the decision in the bundle `log.md` (`**Creation**` with the approving actor; while G0 is pending, an `**Update**` entry for the proposal, never `**Creation**`) and mark the approved documents `stable` with `verified`.

### 2. Intake and intent (gate G1)
1. Classify the input and the task type (`intake.md`); identify the feature, or propose a name for a new one.
2. Derive everything the request, the bundle, and the repository can answer, recording each source.
3. Check the size; propose a split if the intake guide's limits are exceeded.
4. Propose the track: `lite` only when all the contract's lite conditions hold; `express` only under the [Vibe-coding guardrail](#vibe-coding-guardrail); otherwise `full`.
5. Create `{task_dir}` with `status.md` (`next: Intent`) and a draft `intent.md`; update the indexes; add a `**Creation**` log entry.
6. Interview until no question is `open`: ask those that change scope or behaviour; set the rest `deferred` for the plan, as the intake guide says. After each round, repeat the size check of 3.
7. Run **Intent validation** and fix every failure.
8. Set `phase_intent: in_review` and send the gate request (on `lite` and `express`, continue to step 3 and send one request for G1 and G2). On approval: `phase_intent: approved`, `intent_revision` = latest revision, `intent.md` `stable` with `verified`, an `Approvals` row, `next: Plan`.

### 3. Plan and validation plan (gate G2)
1. **Existing work**: search the repository and the bundle for code to reuse, partial work, and similar features. For a `bugfix`, reproduce the defect and find the root cause with evidence before planning the fix; if it cannot be reproduced, raise an open question.
2. Write `plan.md`, applying the [Engineering guardrails](#engineering-guardrails): `Module map` first, then interfaces, cross-cutting concerns, `Decisions`, `Work items`, and the `Conformance checklist` from `architecture.md` → `Conformance rules`, plus any rule a work item of this plan adds there (source `added by W{n}`). Settle every `deferred` intent question in a `Decisions` row.
3. Write `validation.md` → `Validation plan`: at least one case per acceptance criterion, at the lowest level that proves it, automated wherever the stack has a test runner, with the commands in `architecture.md`.
4. Record the design-phase decision (contract → *Task types and tracks*).
5. **Orchestration**: when helpers could build work items at the same time, fill `plan.md` → `Orchestration` per `orchestration.md`; otherwise write `n/a`.
6. A requirement that cannot be met within `architecture.md` is an open question for the human — adapt the requirement, or amend the architecture as a planned work item. Never deviate silently.
7. Run **Plan completeness** and fix every failure.
8. Set `phase_plan: in_review` and send the gate request for `plan.md` and the validation plan; each requested change is a new revision. On approval: `phase_plan: approved`, `plan_revision` = latest revision, `plan.md` `stable` with `verified`, `phase_design` to `pending` or `skipped`, an `Approvals` row, `next: Design` or `Build`. On `lite` and `express` the same approval completes step 2.8.

### 4. UX design (gate G3)
Only when `phase_design` is `pending`: write `ux_design.md` covering every view and state the plan lists, following a profile skill for the user-interface stack when one is available. Set `phase_design: in_review` and send the gate request. Feedback within the intent and plan is a design revision; conflicting feedback is a [revert](#revert). On approval: `phase_design: approved`, the document `stable` with `verified`, an `Approvals` row, `next: Build`.

### 5. Build
1. Check the contract's **Hard gate**; not met → go to the phase that is not approved; do not code.
2. Set `phase_build: in_progress`; on the first run add one `Progress` row per work item (`todo`) and record the `git` anchor, when there is one.
3. **Build spec**: before the first work item — also for a task resumed in Build without one — write `build.spec.md` per the contract's **Build spec** rule; `review: auto` unless the human asks to review it or agrees to your proposal, then per *Build-spec review*.
4. Each work item, dependencies first: set its row to `doing` with its builder as owner (you, or the helper you assign it to); add or update its `build.spec.md` entries; change only the files it lists, as the `Module map` assigns them; write its validation cases; run the lint, build, and test commands from `architecture.md` — one that needs files a later work item creates runs on the files that exist, and in full in the work item that completes them; append a `Run log` row; set the row to `done` with the run as evidence. Done means its cases exist and pass.
5. **Parallel build** — only when `plan.md` → `Orchestration` assigns helpers, or work items of a plan without it are built at the same time: as lead, follow `orchestration.md` → *Running it* and the contract's *Parallel work*; as a helper, write only your work item's files and your `W{n}.spec.md`, and stop on any proposed change, blocker, or question for the human.
6. Commit only if the human or the repository's rules ask; then one commit per work item with `{task_id} W{n}` in the message, recorded as evidence.
7. A build-time choice a maintainer would ask "why?" about is a `plan.md` → `Decisions` row (phase `build`); one that would change the `Module map`, an interface, the data model, or a dependency is a [revert](#revert).
   - *Decision row*: the return shape of a function whose name and parameters the plan lists; making one listed error type a subtype of another; a private helper's name.
   - *Revert*: adding, removing, or renaming a file, a public symbol, a command, a message the user sees, or a stored field; importing what the `Module map` forbids; a new dependency.
   - Two plan sections contradict each other and one reading satisfies both without changing a listed row: take it and log a decision row naming both; otherwise revert.
8. **Follow-ups**: anything noticed that the plan does not cover and that does not stop the work item (a gap, a limitation, new scope) is a `status.md` → `Follow-ups` bullet, never built unasked.
9. **Failures**: record any failure not fixed at the first attempt in `status.md` → `Blockers`. Fix the root cause; never delete or skip a test, weaken an assertion, disable a lint rule, or suppress a warning to pass. After three failed attempts at one failure, or when only the human can provide what it needs: set it `needs-human`, `phase_build: blocked`, say what is needed, end the turn. A failure caused by the plan is a [revert](#revert).
10. **Operations**: ask before performing one and record the decision (contract → **Approvals** → *Operations*); rejected or unanswered, and the work item cannot finish without it: a blocker, as in 9.
11. Every row `done` → `phase_build: done`, `next: Validation`.

### 6. Validate (gate G4)
1. Set `phase_validation: in_progress`; run every case of the validation plan against the current code and record each run; fill `Results`; tick every `Conformance checklist` item in `Conformance` with evidence.
2. A failing case is a `Defects` row: fix it under step 5 if the plan covers it and rerun the whole plan; otherwise [revert](#revert).
3. Run **Validation completeness**; set `validation.md` → `result: passed` and `phase_validation: in_review`.
4. Gate request with: cases passed, failed, and not run; the commands to run the software and its tests; each `manual` case with its steps for the human to perform and report — an approval without a result accepts that case as `not run`; any deviation, deferred defect, or follow-up.
5. Record each manual result the human reports as a `Run log` row with their actor and update `Results`; record every remark in `Acceptance`, classified per **Acceptance remarks**.
6. On approval: `phase_validation: accepted`, `validation.md` `stable` with `verified`, an `Approvals` row, `next: Close`. A manual case left without a result stays `not run`: say so in the `Approvals` note and add a `Follow-ups` bullet. A project document a work item of this task wrote or completed becomes `stable` with the same `verified`.

### 7. Close
1. Update the feature's `spec.md` per the contract's task-type table (create it for `create`; `coverage: partial` for code that had no spec), linking each acceptance criterion to the case that proves it and adding this task to `Source tasks`. For each feature in `also_touches`: merge what this task changed in it into its `spec.md`, add this task to its `Source tasks`, and make sure its `index.md` links to the task. List each `Follow-ups` bullet that describes how the built feature behaves under `Known limitations`.
2. Promote decisions — scope `feature` → `spec.md` → `Decisions`; scope `project` → `project/decisions.md` — each linking to its plan row.
3. Update `review.md` a last time when the task has one. Then `status.md`: rewrite the `Handoff note` as Delivered / Verified / Follow-ups (every `Follow-ups` bullet); `next: done`, `claim: none`. `build.spec.md`, when present → `stable` with `verified` (by the human when a `BS` row approved it, else by you); every `W{n}.spec.md` merged and `deprecated`; a remaining `handoff.md` → `deprecated`.
4. Move the task to `Closed tasks` in the feature `index.md` (or mark it `closed` in the bundle index); add a `**Completion**` log entry.
5. Run the **Close checklist**; give the human links to `status.md`, `validation.md`, and `spec.md`, and three lines: what was built, the validation result, the follow-ups — each a candidate new task, never started unasked.

### Handoff
Before ending any turn that changed a task, finished or not: run the contract's **Session end**, then show the compact [progress view](#progress-view). Write `handoff.md` from facts checked in this session, listing the rest as assumed. To hand a task to another agent or session, do the same and give the path of `status.md` — all the receiver needs.

### Revert
When new input, review feedback, a failure, or an acceptance remark conflicts with an approved intent, plan, or design: record it and set the phases per the contract's **Revert** rule; stop work toward the conflicting input and tell the human what conflicts with what; as the planning role, turn each trigger into an `Open questions` entry, resolve each with the human, then revise the document (new revision) and return through its gate.

## Engineering guardrails
Applied when planning (step 3), checked when building and validating (steps 5–6); each is a `Conformance checklist` row with source `skill guardrail`.
- **Modularity**: every source file has the single responsibility its `Module map` row names; user interface, domain logic, and data access or I/O live in separate modules, used only through the public interfaces the map lists; dependencies point one way, with no cycles. A source file planned at, or grown beyond, 300 lines is split or justified in a `Decisions` row.
- **Injected dependencies**: a module receives what it depends on (parameters, constructors, or the stack's injection mechanism); a new singleton or global mutable state needs a `Decisions` row.
- **Minimal surface**: only what the `Module map` lists as public interface is exported.
- **Reuse**: use what exists before writing new code; plan an extraction as its own work item when the same logic exists elsewhere.
- **Decision logging**: every choice of technology, dependency, data model, interface, or structure has a `Decisions` row with its reason and a rejected alternative.
- **Security and privacy**: classify the data handled; validate external input at the boundary; no secrets or personal data in source, logs, fixtures, or artifacts; configuration from the environment, not literals.
- **Errors**: none swallowed; every failure path the intent names has handling and a validation case.
- **Logging**: the repository's logging facility and levels; nothing sensitive.
- **Third-party dependencies**: only when the standard library or framework in use does not cover the need; actively maintained, a compatible license, no known major vulnerability; approved at G2. An unplanned dependency is a revert.
- **Tests prove behaviour**: a `bugfix` reproduction case fails before the fix and passes after; every case asserts an observable result of its acceptance criterion.

## Working with other skills
- **Stack or coding-guideline skills**: apply their coding, testing, and tooling rules during steps 4–6; this skill's records, gates, and guardrails still apply.
- **Profiles** (contract → **Profiles**): when a profile's planning skill covers the task's domain (e.g. user-interface work), it runs steps 1–3 and its building skill steps 4–7, under this contract, adding prerequisites, sections, and a design and build process. List it in `status.md` → `profiles`; where it and the contract differ, the contract wins.
- **Application-level profiles** run before the first task and after the last — owning the application's intent, backlog, handover, and a standing approval mode in their own project document; each task they open runs steps 2–7 here with the sections and cases they add.
- **No such skill**: build from the plan, the conventions in `architecture.md`, and the guardrails above.
