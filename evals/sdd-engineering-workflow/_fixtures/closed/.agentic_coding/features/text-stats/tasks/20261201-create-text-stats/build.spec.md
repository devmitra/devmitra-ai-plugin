---
type: Task Build Spec
title: "20261201-create-text-stats build spec"
description: How the text-stats plan is realised as three CommonJS modules with node:test unit tests.
status: stable
revision: 1
plan_revision: 1
review: auto
generated: { by: fixture-agent/1.0, at: 2026-12-01T12:00:00Z }
verified: { by: fixture-agent/1.0, at: 2026-12-02T16:00:00Z }
---
# text-stats — build spec

## Revisions
| Rev | At | By | Sections | Change | Trigger |
|---|---|---|---|---|---|

## 1. Platform (required)
- **Stack and runtime**: Node.js 18+ (package.json → engines), CommonJS, no dependencies (architecture.md).
- **Platform specifics**: n/a

## 2. Flow (full)
```
summarize(text) -> wordCount(text)        -> number | TypeError
                -> letterFrequency(text)  -> { a-z: count } | TypeError
                -> { words, letters }
```

## 3. Frameworks and libraries (required)
| Name | Kind | Version | Used for | Used in | Source |
|---|---|---|---|---|---|
| node:test | system | built into Node.js >=18 (package.json → engines) | unit tests | test/*.test.js | architecture.md |
| node:assert/strict | system | built into Node.js >=18 (package.json → engines) | assertions | test/*.test.js | architecture.md |

## 4. Components (required)
| Component | Path | Action | Work item | Intent | Reasoning |
|---|---|---|---|---|---|
| wordCount | src/wordCount.js | create | W1 | count words: split on whitespace runs; TypeError for a non-string | D1 |
| wordCount tests | test/wordCount.test.js | create | W1 | prove AC1, AC2 and the TypeError case | V1, V4 |
| letterFrequency | src/letterFrequency.js | create | W2 | count a–z ignoring case, keys in order of first occurrence; TypeError for a non-string | D2 |
| letterFrequency tests | test/letterFrequency.test.js | create | W2 | prove AC3 and the TypeError case | V2, V4 |
| index (wordCount, letterFrequency, summarize) | src/index.js | create | W3 | public entry; `summarize` composes the two modules | Module map |
| index tests | test/index.test.js | create | W3 | prove AC4 and the TypeError case for all three calls | V3, V4 |

## 5. Notes (optional)
- 2026-12-01T13:20:00Z: every work item built by the lead, one at a time.
