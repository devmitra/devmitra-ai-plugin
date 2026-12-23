---
type: Task Validation
title: "20261201-create-text-stats validation"
description: Unit tests with node:test prove each acceptance criterion; all pass and the human accepted the result.
status: stable
plan_revision: 1
result: passed
generated: { by: fixture-agent/1.0, at: 2026-12-01T10:30:00Z }
verified: { by: human:user, at: 2026-12-02T15:30:00Z }
---
# text-stats — validation

## 1. Validation plan
- **Environment**: Node.js 18+; no install step.
- **Commands**: `npm test` (all), or `node --test test/<name>.test.js`.

| ID | Level | Subject | Steps or command | Expected result | Covers |
|---|---|---|---|---|---|
| V1 | unit | wordCount | `node --test test/wordCount.test.js` | "the quick  brown fox" → 4; "" and "   " → 0 | AC1, AC2 |
| V2 | unit | letterFrequency | `node --test test/letterFrequency.test.js` | "Aab!" → { a: 2, b: 1 } | AC3 |
| V3 | unit | summarize | `node --test test/index.test.js` | "Hi hi" → { words: 2, letters: { h: 2, i: 2 } } | AC4 |
| V4 | unit | type errors | `npm test` | 42 → `TypeError` from all three calls | AC5 |

## 2. Run log
| Run | At | By | Commit | Command (summary) | Passed | Failed | Skipped | Notes |
|---|---|---|---|---|---|---|---|---|
| RUN1 | 2026-12-01T13:10:00Z | fixture-agent/1.0 | n/a | `node --test test/wordCount.test.js` (W1) | 3 | 0 | 0 | V1 and the wordCount part of V4 |
| RUN2 | 2026-12-01T13:40:00Z | fixture-agent/1.0 | n/a | `node --test test/letterFrequency.test.js` (W2) | 3 | 0 | 0 | V2 and the letterFrequency part of V4 |
| RUN3 | 2026-12-01T14:05:00Z | fixture-agent/1.0 | n/a | `npm test` (W3) | 8 | 0 | 0 | every case |
| RUN4 | 2026-12-02T15:00:00Z | fixture-agent/1.0 | n/a | `npm test` (validation) | 8 | 0 | 0 | every case |

## 3. Results
| AC | Cases | Result | Evidence (run › case) |
|---|---|---|---|
| AC1 | V1 | pass | RUN4 › V1 |
| AC2 | V1 | pass | RUN4 › V1 |
| AC3 | V2 | pass | RUN4 › V2 |
| AC4 | V3 | pass | RUN4 › V3 |
| AC5 | V4 | pass | RUN4 › V4 |

## 4. Conformance
| ID | Result | Evidence (file › symbol) |
|---|---|---|
| C1 | pass | src/wordCount.js, src/letterFrequency.js › no require of another module |
| C2 | pass | test/index.test.js › every call throws TypeError |
| G1 | pass | each file matches its Module map row |

## 5. Defects
| ID | At | Case | Description | Status | Resolution |
|---|---|---|---|---|---|

## 6. Acceptance
| Round | At | Shown how | Remark | Classification | Action |
|---|---|---|---|---|---|
| 1 | 2026-12-02T15:30:00Z | test output and a summary in chat | "Accepted." | accepted | none |
