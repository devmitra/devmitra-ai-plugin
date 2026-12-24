# `review.data.json`

The source of `review.md` and `review.html`. `collect` and `build` keep it in step with the repository and preserve your text. It holds no local path. Commit or ignore it together with `review.md`.

## Fields you edit, per entry in `files`

| Field | Value | Needed for |
|---|---|---|
| `kind` | `code`, `test`, or `other` | all; the script guesses it once |
| `include` | `true`, or `false` to leave the file out; `null` means you must decide | SDD tasks |
| `reason` | why the file is left out | `include: false` |
| `summary` | one to three sentences; `` `code` `` is allowed, other Markdown is shown as typed | all |
| `priority` | `high`, `medium`, or `low`: how important it is to review this file. The script guesses it once from the path; the documents are sorted by it | all |
| `priority_reason` | why, in a few words; the script fills it in for tests and images | all |
| `tests` | list, see below | `code` and `test`, unless `no_test`; optional for `other` |
| `no_test` | `true` when no test covers the file | `code` without `tests` |
| `verify` | list of steps, one string each | `code` and `test`; optional for `other` (not shown when `low`) |
| `expected` | what the person should see | with `verify` |
| `stale` | delete it once the listed text is renewed | when present |

A deleted file needs only `summary` and the priority. A changed test file listed in the `tests` of another entry is shown there and needs no text of its own (`covered: true`). An SDD task's own documents (`document: true`) have no priority: they are listed last, under "Task documents".

### An entry in `tests`

| Field | Value |
|---|---|
| `path` | the test file, from the repository root |
| `command` | runs only this test |
| `cwd` | folder to run it from, from the repository root; `.` is the root |
| `setup` | what must be done first, or empty |
| `result` | `passed`, `failed`, or `not run` |
| `reason` | required unless `passed` |

## Example

```json
{
  "path": "src/login/validateEmail.ts",
  "kind": "code",
  "include": true,
  "summary": "Checks the email format before the form is sent. Returns a message for an empty or invalid address.",
  "priority": "medium",
  "priority_reason": "sign-in form, but the server checks the address again",
  "tests": [
    {
      "path": "src/login/validateEmail.test.ts",
      "command": "npx vitest run src/login/validateEmail.test.ts",
      "cwd": ".",
      "setup": "Run `npm ci` once.",
      "result": "passed",
      "reason": ""
    }
  ],
  "no_test": false,
  "verify": ["Open the login page.", "Enter `abc` and select Sign in."],
  "expected": "\"Enter a valid email\" appears under the field."
}
```

## Fields the script owns

`state`, `old_path`, `line`, `fingerprint`, `group`, `plan_item`, `test_candidates`, `covered`, `document`, `ready_text`, a test's `state` and `fingerprint`, and everything outside `files`. Your changes to them are overwritten or break the freshness check.
