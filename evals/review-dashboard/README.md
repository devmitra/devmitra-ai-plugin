# Evals: `review-dashboard`

Four cases on a small Node package staged by [`_fixtures/stage.sh`](_fixtures/stage.sh). They need `git` and Node 18 or later in the sandbox; `gh` is not needed. On macOS, `/usr/bin/git` cannot run there, because it forwards to Xcode, which the sandbox blocks: a standalone `git` must come first on `PATH`, or the scaffold stops the run.

| Case | Checks |
|---|---|
| `rd-01-uncommitted` | uncommitted and untracked changes, single-test command, missing test reported, a review priority with a reason, no HTML unasked |
| `rd-02-branch` | comparison with a named branch, HTML on request |
| `rd-03-no-changes` | nothing written when nothing changed |
| `rd-n1-code-review` | the skill does not fire for a request to find bugs |

Runs cost real agent sessions: run them only when asked, and pilot first.

```bash
claude plugin eval . --scaffold --tag review-dashboard --allow-tools Write Edit Bash --runs 1 --judge-model opus --no-publish
```
