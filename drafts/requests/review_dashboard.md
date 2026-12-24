# Review Dashboard skill: intent and specification

- **Status**: revision 2 approved (2026-12-23), with the recommended answers in section 10. The skill is built and connected to the SDD workflow and the plugin files. Revision 3 was requested and built on the same day.
- **Revision**: 3 (2026-12-23): review priority for each file, and files sorted by it instead of newest first
- **Revision 2** (2026-12-23): optional HTML page; `git` as the main tool, with `gh` when available; files built by a script
- **Skill name**: `review-dashboard`
- **Source**: requirements given by voice (speech recognition garbled some, so check "What I understood" first), then three typed changes in revision 2.

## 1. What I understood

1. It is a generic skill: any coding agent or model can use it.
2. It works on its own, and with the SDD workflow.
3. Its main output is a Markdown file, `review.md`. An HTML page with the same content is optional. It is not the HTML dashboard from `ai-micro-harness`.
4. `git` is the main tool for finding what changed. The GitHub CLI (`gh`) adds details when it is available.
5. In an SDD task, `review.md` is saved in the task folder beside `plan.md`. It shows the workflow status at the top and is updated at each gate.
6. Outside SDD, it is saved in a review-docs folder that you can gitignore. It shows no workflow status.
7. Each changed file gets a link, a summary of the change, its test file, a way to run only that test, and steps to verify it by hand.
8. Files that cannot be tested, such as Markdown, are only listed.
9. Files are sorted by how important they are to review (revision 3). Within the same priority, new entries go at the top and earlier ones move down.
10. Standalone, with nothing else said, it covers the current changes in the repository. If you name a branch, it compares the current branch with that one.
11. It is a live file: the same file is updated, with a revision and a header.
12. A script builds the Markdown and the HTML. The agent does not write them by hand.

## 2. Intent

**Problem.** After an agent works on a repository, a person has to work out which files changed, why, and how to check each one.

**Goal.** One Markdown file from which a person can open every changed file, understand the change, and verify it on their own machine.

**Not in scope**
- Judging the code. It is a guide for a human reviewer, not a code review, and gives no verdict.
- Approving an SDD gate. Approvals stay in chat and in `status.md`.
- Writing missing tests, changing product code, committing, pushing, or posting to a pull request.

## 3. Modes

| | SDD | Standalone, no branch named | Standalone, branch named |
|---|---|---|---|
| **Used when** | The work belongs to an open SDD task | No SDD task, or the user asks for a standalone review | The user names a target branch |
| **Compares** | The task's starting commit (`git.base`) with the files as they are now | The last commit with the files as they are now | The point where the current branch left the target, with the current branch's last commit |
| **Uncommitted and untracked files** | Included, when they belong to the task | Included | Not included; the header says if any exist |
| **Saved as** | `{task_dir}/review.md` | `review-docs/working-tree/review.md` | `review-docs/{current}--vs--{target}/review.md` |
| **Workflow status** | Yes | No | No |

- `review-docs/` is at the repository root. In branch names, `/` becomes `-` in the folder name.
- Each comparison has its own folder, so one never overwrites another.
- The review's data file and the optional HTML page are saved beside `review.md` (see section 6).
- The skill never edits `.gitignore` unasked. The first time it creates `review-docs/`, it says the folder can be ignored.
- The skill's own files (`review.md`, `review.html`, `review.data.json`, and `review-docs/`) are never listed as changes.
- **No changes found**: write nothing, say so, and offer to compare with the default branch.

## 4. Content of `review.md`

### Header
- **SDD only**: the frontmatter every document in the bundle needs (`type: Task Review`, title, description, status, generated).
- **Both modes**: title, revision, last updated, what was compared (branches and commits), number of files, how many have each priority, and number of files with no test.
- **SDD only**: task, current phase, next step, and the state of each gate, all copied from `status.md`. If the two differ, `status.md` is right.
- **Revision history**: one line per revision, saying what changed since the previous one.

### Entry for each changed code file
1. **File**: a link, and whether it is new, changed, renamed, or deleted.
2. **Priority**: `high`, `medium`, or `low`, with a short reason (see Priority below).
3. **Summary**: what was added or changed, in one to three sentences. For a new file, what it is for.
4. **Plan item** (SDD only): the work item it delivers, linked to `plan.md`.
5. **Test file**: a link, and whether the test is new, changed, or unchanged.
6. **Run only this test**: a command to copy, the folder to run it from, and any setup it needs.
7. **Verify by hand**: short steps and the expected result.
8. **Test result**: `passed`, `failed`, or `not run`, with the reason.

### Rules
- **Missing test**: the entry says "No test found" and is counted in the header. The skill never invents a test or a command.
- **Integration tests**: when a file is covered by an integration test, give the command for that test alone.
- **Shared tests**: one test file may cover several code files; each entry links to it.
- **Test commands** come from the project's own setup (scripts, build files, documentation). The agent runs each one when it is local and safe, and otherwise marks it `not run`.
- **Files that cannot be tested** (documents, images, generated files, configuration): those with low priority go in a compact list with a link and a few words each; the others get a full entry in their priority's section. Configuration that can be checked gets its check command.
- **Links** are relative to `review.md` and point to the first changed line where that helps, so they open in VS Code and on GitHub. A deleted file is named without a link.
- **Private data**: no secret, credential, or personal data is copied into the file.

### Priority
How important it is that a person reviews the file, by what a mistake in it would do to the product, its infrastructure, its setup, or its security. It says where to look first; it is not a verdict on the code.

| Level | Files |
|---|---|
| High | security, payments, personal data, stored data, infrastructure, deployment, dependencies, setup, core product logic |
| Medium | other code, configuration, and resources that ship with the product |
| Low | helper scripts, developer tools, tests, examples, other non-production code, documents, images |

The script makes a first guess from the path. The agent confirms or corrects it from the diff and gives the reason; a review is not built without one. For tests and images the script also supplies the reason.

### Order
High priority first, then medium, then low. Within a priority the newest changes come first: in SDD, the work since the previous gate; standalone, the work since the previous revision. When files changed at different times, each entry says when it last changed. Each file appears once. An SDD task's own documents have no priority and come last.

## 5. Updating

- The same file is updated in place, and each update that changes its content raises the revision by one.
- **SDD**: created at the first gate of a task, updated just before each later gate request, and updated a last time before the task closes. A closed task's file is never changed.
- **SDD, parallel work**: only the lead agent writes `review.md`.
- **Standalone**: updated when the user asks again for the same comparison.
- Text a person added to `review.md` under a `Reviewer notes` heading is kept unchanged. Edits elsewhere in the file are replaced by the next build.

## 6. Script and tools

### Who does what
The script collects the facts and builds the files. The agent supplies only what needs understanding.

| Script | Agent |
|---|---|
| Changed files, their state, and first changed line | Summary of each change |
| Branches, commits, and pull request details | Steps to verify by hand |
| Workflow status and plan items, read from the task's documents | Plan item, when the task's documents do not show it |
| Likely test files, found by the project's naming | Confirming the test file and the command that runs only that test |
| Links, order, counts, revision, and dates | Running the test and recording the result |
| First guess of each file's priority | Confirming the priority, and the reason for it |
| `review.md` and `review.html` | |

### The script
`scripts/review.js` needs Node 16 or later and no packages, like the plugin's other scripts.

| Command | What it does |
|---|---|
| `collect` | Reads the changes and updates `review.data.json`. Lists the files whose text is missing or out of date. |
| `build` | Writes `review.md`; with `--html`, also `review.html`. |
| `check` | Reports missing or out-of-date text, broken links, and files that no longer match the data. Writes nothing. |

- **Flow**: `collect`, then the agent fills in the text in `review.data.json`, then `build`, then `check`.
- **`review.data.json`** is the source for both files. It keeps the agent's text between updates, so only files that changed again need new text.
- **Out-of-date text**: the script stores a fingerprint of each file. When the file changes, its summary and test result are marked out of date until the agent renews them.
- **Incomplete text**: `build` stops and names the entries, so an unfinished review is never presented as complete.
- **Templates** for both files are in the skill's `assets/`, so the layout can change without changing the script.
- **No Node**: say that the review could not be built and why. Do not write the files by hand. An SDD task continues without them.

### `git` and `gh`
- **`git`** is the main tool and is required. It finds every change, including uncommitted ones.
- **`gh`** is used only when it is installed and signed in. It adds the pull request, its target branch, and the default branch.
- **Without `gh`**: everything still works. The default branch comes from `git`, and the header says that pull request details are missing. The skill never installs `gh` or signs in.
- **Not a git repository**: stop and say so. In an SDD task, use the files listed in the task's `Progress` table.
- The skill only reads: it changes nothing in `git` or on GitHub.

### Optional HTML page
- Built only when the user asks. After that, each update to the same review rebuilds it, so the two files always match.
- One file that works offline, with no outside scripts, fonts, or requests.
- Same content as `review.md`, plus a button to copy each test command, a filter for high priority files, files without a test, or files with a failed one, and a link that opens each file in VS Code.
- The VS Code link is worked out when the page is opened, so no path from anyone's computer is saved in the file.
- Text from the repository is escaped, so it cannot run as code in the page.
- It is read-only: no verdicts, comments, or approvals.

## 7. Examples

Names and results below are illustrative.

### SDD

```markdown
---
type: Task Review
title: "Review: 20261223-create-login"
description: Files changed by this task and how to verify them.
status: draft
generated: { by: {actor}, at: 2026-12-23T14:10:00Z }
---
# Review: 20261223-create-login

Revision 3 · updated 2026-12-23 14:10 · `feature/login` since `a1b2c3d` · 4 files · 1 medium priority · 0 without a test

**Workflow**: Validation · next: G4 acceptance
G1 approved · G2 approved · G3 skipped · G4 pending ([status](status.md))

## Medium priority

### [src/login/validateEmail.ts](../../../../../src/login/validateEmail.ts#L1) (new)
- **Priority**: Medium (sign-in form, but the server checks the address again)
- **Last changed**: since G2 (plan approved)
- **Summary**: Checks the email format before the form is sent. Returns a message for an empty or invalid address.
- **Plan item**: [W2](plan.md)
- **Test file**: [validateEmail.test.ts](../../../../../src/login/validateEmail.test.ts) (new)
- **Run only this test**, from the repository root:
  `npx vitest run src/login/validateEmail.test.ts`
- **Verify by hand**: Open the login page, enter `abc`, and select Sign in. "Enter a valid email" appears.
- **Test result**: passed

## Task documents
- [plan.md](plan.md) (new): the approved plan
- [intent.md](intent.md) (new): the approved intent

## Revision history
- 3: added the build files
- 2: added the plan
- 1: created with the intent
```

### Standalone, compared with a branch

```markdown
# Review: feature/login compared with main

Revision 1 · updated 2026-12-23 14:10 · `a1b2c3d`..`d4e5f6a` · 1 file · 1 high priority · 1 without a test

## High priority

### [src/api/session.ts](../../src/api/session.ts#L42) (changed)
- **Priority**: High (decides how long a sign-in stays valid)
- **Summary**: Sessions now expire after 30 minutes without activity.
- **Test file**: No test found
- **Verify by hand**: Sign in, wait 30 minutes, and reload. The login page appears.
```

## 8. Acceptance criteria

| ID | Criterion |
|---|---|
| AC1 | In an open SDD task, `review.md` is created beside `plan.md` with the status from `status.md`. |
| AC2 | At each later gate the same file is updated, its revision rises, and new work comes first within each priority. |
| AC3 | With no branch named, all uncommitted and untracked changes are covered. |
| AC4 | With a branch named, exactly the files changed since the branches split are covered, with no workflow status. |
| AC5 | Every changed code file has a summary, a test file or "No test found", and verification steps. |
| AC6 | Every test command runs only the test it names. |
| AC7 | Every link opens the right file from `review.md` in VS Code. |
| AC8 | Without `gh`, the file is still created from `git` alone and says what is missing. |
| AC9 | With no changes, no file is written. |
| AC10 | The SDD workflow still completes when this skill is not installed. |
| AC11 | The skill does not start for "review my code" or a request to find bugs. |
| AC12 | `review.md` and `review.html` are written only by the script, and building twice from the same data gives the same content. |
| AC13 | `review.html` is created only when asked for, opens offline, and matches `review.md`. |
| AC14 | When a file changes after its summary was written, `check` reports it and `build` stops until the text is renewed. |
| AC15 | `Reviewer notes` in `review.md` survive a rebuild. |
| AC16 | Every listed file has a priority and a reason, and both documents list high before medium before low, including files that cannot be tested. |

## 9. What building it will change

- **New**: `skills/review-dashboard/` with `SKILL.md`, `scripts/review.js`, and the Markdown and HTML templates in `assets/`; `.cursor/rules/review-dashboard.mdc`; and an eval set that includes a case where the skill must not start.
- **SDD workflow**: `review.md` becomes an optional task document in `sdd_contract.md`, and `SKILL.md` gets a short step to update it at each gate. The contract stays free of tool names, and its copies in the other three skills must stay identical.
- **Plugin**: `AGENTS.md`, `README.md`, and a version bump in `plugin.json`.

**Before building**: `sdd_contract.md`, the SDD `SKILL.md`, `AGENTS.md`, and `plugin.json` already have uncommitted changes on `feature/spec_and_unit_of_sub_task`. Commit those first so the two pieces of work stay separate.

## 10. Open questions

Approving this document accepts the recommended answers. Q3 (`git` or `gh`) was decided in revision 2: `git` is the main tool, with `gh` when available.

| # | Question | Recommended | Alternative |
|---|---|---|---|
| Q1 | In SDD, what does the file cover? | The whole task so far | Only the current session's changes |
| Q2 | When a listed file changes again, where does it go? | To the top of its priority, with an updated entry (revision 3) | It stays in place at the bottom |
| Q4 | Is `review-docs/`, with one folder per comparison, right? | Yes | One `review.md` that is replaced each time |
| Q5 | Should SDD tasks get the file automatically? | Yes, when the skill is installed | Only when you ask |
| Q6 | When is the HTML page built? | Only when you ask, then kept up to date | Every time, unless you turn it off |
