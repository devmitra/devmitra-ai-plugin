# Orchestration: work items built in parallel

How the planning role specifies (step 3) and the lead runs (step 5) work items that helpers build at the same time. Read it only to propose a parallel build, or when `plan.md` → `Orchestration` is not `n/a`. Who writes which file is the contract's *Session continuity* → *Parallel work*; this file adds what a helper is given.

## When to propose it
Propose `parallel` only when all hold; otherwise the section is `n/a` and the lead builds every work item, one at a time:
- the environment can start sub-agents, or other sessions, that read and write this workspace;
- at least two work items depend on neither one another nor a common file;
- each work item a helper would build passes the unit checks below.

A plan with no `Orchestration` section (written before it existed) counts as `n/a`; it may still be built in parallel under *Parallel work*.

## Unit sub-task (UST)
A work item a helper builds is a UST: one work item, one profile, one unit type. A work item that fails a check is split into more work items in the plan.

| Property | Check |
|---|---|
| Fully specified | Its brief has every field; no open question and no decision is left to the helper. |
| Small context | It needs only its brief, `Files`, `Read`, and `Contracts`: about 6 product files plus their tests. |
| Testable alone | Every dependency outside `Files` is reached through a contract and replaced by a fake named in `Fakes`; all test data is synthetic. |
| Revertible | Reverting its change set undoes it; nothing outside `Files` changes and nothing is applied to a shared target; a schema or infrastructure change is additive or has a tested down path. |
| Verifiable alone | `Verify` gives at most 3 local steps, each with its expected result. |
| Documented | Its unit doc goes where `Docs` says. |

**Sizing**: split a work item that needs two profiles or two unit types, provides two contracts, or needs a decision not yet made (make it a `Decisions` row first); join one smaller than its brief to a neighbour of the same type. **Order**: contracts and fakes first, then the units, then one integration work item per feature — the only one that edits shared wiring (routes, composition root, dependency injection, registries) — in a wave of its own.

## Planning it (step 3)
Fill `plan.md` → `Orchestration` from its template:
1. **Mode**, with the reason.
2. One row per work item:
   - **Wave**: work items of one wave share no file and do not depend on one another. A wave starts when every work item it depends on is merged.
   - **Built by**: `lead` (then `—` in the next three columns), or the profile whose *Takes* line fits ([profile index](roles/README.md)). None fits: `lead`, or `ad hoc` with a one-line `Expertise` in the brief, on `base.md` alone.
   - **Unit type**: from that profile's catalog ([index](roles/README.md#unit-catalogs)); `none` when none fits, and the brief's `Done when` carries the checks.
   - **Tier**: `small` unless the profile or the unit type says `medium`. A work item that needs `large` is too big or leaves a decision open: split it or decide first.
   - **Agent**: the name of an agent your environment already defines whose description fits the profile; otherwise `ad hoc` (a sub-agent started with the composed profile). A new agent definition is written into the repository only when the human asks, as a work item.
3. One brief per work item a helper builds, with the fields its template lists. The rest of a brief is composed at hand-out: Goal, Files, Depends on, and Covers from the `Work items` row; Stack and Commands from `build.spec.md` and `architecture.md`; Done when from the validation cases of what it covers, the unit type's checks, and the base checks.

The human approves the section with the plan at G2: what runs in parallel, on which profile, tier, and agent.

## Running it (step 5, as lead)
1. Complete `build.spec.md` for every work item you will hand out, with the `BS` approval when `review: required`.
2. Start a work item when every work item it depends on is merged and no running one shares a file with it: set its `Progress` row to `doing` with the helper as owner, and give the helper only:
   - its composed profile: [`roles/base.md`](roles/base.md), the profile and the files it `extends`, keeping only the `### {stack}` sections the work item uses, then the unit type's section of its catalog — by hand, or with `node <this-skill-dir>/scripts/compose_profile.js --profile {profile} --stack {ids} --unit {type}`;
   - its brief: the plan's brief plus the composed fields; its `Components` rows from `build.spec.md`, in the `W{n}.spec.md` columns; and the facts its report needs — `{task_id}`, `Report to: {task_dir}/W{n}.spec.md`, the `build.spec.md` revision, and its actor (the one your environment gives it, else `helper-W{n}/{model}`);
   - the [`W{n}.spec.md` template](sdd_templates.md#wnspecmd).

   Never the conversation, the whole plan, or another work item's brief.
3. Use the agent and tier the plan names. When they are not available, start an ad hoc helper with the same profile, or build the work item yourself: that changes who builds it, not what is built, so the plan does not change; the `Progress` owner records it.
4. Merge each `stable` `W{n}.spec.md` as *Parallel work* says. Before setting its row to `done`, run its validation cases yourself and record the run. A helper that stopped with a proposed change, a blocker, or a question: settle it as *Parallel work* says, and start the work item again with the answer in its brief.
5. With no way to start helpers, build the work items yourself in wave order.
