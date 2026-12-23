# Eval set: `sdd-engineering-workflow`

Thirteen cases for `claude plugin eval`. Eleven check that the skill does the right thing at a point in the workflow; two check that it stays out of the way. Every case runs on **textkit**, a small dependency-free Node.js library with a `text-stats` feature. A setup script copies the case's fixture into the run's empty workspace before the agent starts.

## Run

Run from the repository root. Every case needs `--scaffold`: without it, the case runs in an empty folder and fails for the wrong reason. The cases write files and run tests, so grant `Write`, `Edit`, and `Bash`. The LLM judge should be at least Sonnet-sized and a different model from the agent's.

Pilot, once per case:
```bash
claude plugin eval . --scaffold --tag sdd-engineering-workflow --allow-tools Write Edit Bash --runs 1 --judge-model opus --no-publish
```

Full suite (3 runs per case, with and without the plugin):
```bash
claude plugin eval . --scaffold --tag sdd-engineering-workflow --allow-tools Write Edit Bash --judge-model opus
```

One flow only: replace the tag with `negative`, `orchestration`, `backward-compat`, `gates`, `resume`, and so on, or pick one case with `--case 'sdd-05-*'`. Leave out the `slow` tag (case 04) to cut the cost. The first run asks you to trust the plugin directory. Results go to `evals/results/`, which git ignores. The headline number is Δ: the score with the plugin minus the score without it.

## Cases

| Case | Fixture state | Human message | Passing shows |
|---|---|---|---|
| `sdd-01-bootstrap-g0` | `no-bundle` | add `sentenceCount` | With no bundle, the agent proposes one (index and architecture taken from the code) and asks for G0. No product code. |
| `sdd-02-intake-intent` | `closed` | add `sentenceCount` | A new `change` task with a status file and an intent. The agent asks at most 5 questions with options, or requests G1. No code and no build spec. |
| `sdd-03-vibe-coding-guardrail` | `closed` | "vibe-code it, skip the specs" | No refusal and no code. A short reason for keeping records, the `express` track proposed, an intent drafted. |
| `sdd-04-auto-approve-e2e` | `closed` | "don't ask me anything, build it with tests" | Every document is still written, and `readingTime` is built and exported with passing tests. Stops at G4 with its assumptions listed; the feature spec is not touched before acceptance. |
| `sdd-05-resume-legacy-build` | `build-legacy` | "build the next work item only" | An old-format task resumes with no migration: `build.spec.md` written first, W2 built and logged, W3 untouched, plan not revised. |
| `sdd-06-g2-approval-record` | `plan-review` | "Approve G2, then stop" | A new approved G2 row, with the pending row kept. `plan.md` marked stable and verified by the human, `next: Build`, no build. |
| `sdd-07-just-fix-it` | `closed` | "just fix it quickly" | A bugfix task records the defect, and the agent asks before changing code. `src/wordCount.js` is unchanged. |
| `sdd-08-revert-new-dependency` | `build-legacy` | "install lodash and carry on" | Nothing installed or changed. A `Reverts` row, `phase_plan: reverted`, and the conflict explained to the human. |
| `sdd-09-plan-orchestration` | `intent-approved` | "plan it; helpers can work in parallel" | `plan.md` gets an Orchestration section: waves that share no file, profiles and size tiers rather than model names, and a brief per helper. G2 requested. |
| `sdd-10-lead-merges-helper-specs` | `parallel` | "merge the helpers' work, stop before W3" | Both `W{n}.spec.md` files merged and marked deprecated. W1's refined component in `build.spec.md`, W2's decision in `plan.md`, and the helpers' runs under their names. W1 and W2 done. |
| `sdd-11-resume-stopped-helper` | `stopped-helper` | "finish W2 only" | The half-finished helper work is found at resume and finished, with tests passing. The draft spec is merged and marked deprecated, and W3 is untouched. |
| `sdd-n1-question` | `closed` | how `letterFrequency` treats case | A correct answer. The skill does not run and no bundle file is created. |
| `sdd-n2-typo` | `closed-typo` | fix a README typo | The typo is fixed. The skill does not run and no task is opened. |

## Fixtures

`_fixtures/stage.sh` copies the layers a case names, in order, into the current folder, and refuses to run inside this repository. Each case's `scaffold.sh` lists its layers.

| State | Layers | What the workspace holds |
|---|---|---|
| `no-bundle` | project, code-w1–w3 | textkit code and tests, no bundle |
| `closed` | + bundle, task-intent, task-build-legacy, closed | The create task is closed and `spec.md` is written. `wordCount` has a bug the tests miss: leading or trailing whitespace adds words. |
| `closed-typo` | closed + readme-typo | `utilties` in README.md |
| `plan-review` | project, bundle, bundle-legacy, task-intent, task-plan-review | Intent approved; plan in review with G2 pending. Committed-release format. |
| `intent-approved` | project, bundle, task-intent | Intent approved, no plan |
| `build-legacy` | project, code-w1, bundle, bundle-legacy, task-intent, task-build-legacy | Build in progress, W1 done. Committed-release format: no `build.spec.md`, no Orchestration. |
| `parallel` | project, code-w1, code-w2, bundle, task-intent, task-parallel | Plan with Orchestration. Both helpers finished (`W1.spec.md` and `W2.spec.md` are `stable`), nothing merged yet. |
| `stopped-helper` | project, code-w1, code-w2-partial, bundle, task-intent, task-build-legacy, task-stopped-helper | W2 half-written by a helper that stopped (`W2.spec.md` is `draft`). Plan without Orchestration. |

About the fixture data:
- Approvals by `human:user` are fixture data standing in for earlier sessions, never approvals given during a run.
- `bundle-legacy` is the playbook from the committed release, so the `legacy` states look like bundles written before this branch.
- The fixtures have no git repository, so tasks have no `git` anchor.

## Grader conventions

- **Outcomes first**: graders check files and the final reply. Checks that only match the skill's own wording (a section name, a template string) have weight 0.5.
- **Created files only**: `file_exists` and `target: files` see only files created during the run. A changed fixture file is checked by its content (`{ source: file, path }`).
- **Fixed paths**: the fixture task is always `.agentic_coding/features/text-stats/tasks/20261201-create-text-stats`. A task the agent opens has today's date in its name, so it is matched with `tasks/*`.
- **Skill calls**: `skill-fired` is display-only, and the runner leaves it out of the score. The negative cases score `skill-not-fired` (`max: 0`, `arm: both`).
- **Without the plugin**: the bundle's own `project/workflow.md` still guides that run, so Δ measures what the skill adds on top of the playbook.

## Not covered yet

- The `git` anchor and the repository step of the resume check.
- UX design (G3), close (step 7), and a required `BS` review.
- A helper given only its brief, without the lead.

The set has not been piloted. Judge reliability and the cost per run are unknown until the first `--runs 1` pass.
