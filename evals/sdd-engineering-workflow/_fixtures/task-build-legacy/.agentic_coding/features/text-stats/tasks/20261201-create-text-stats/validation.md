---
type: Task Validation
title: "20261201-create-text-stats validation"
description: Unit tests with node:test prove each acceptance criterion; result pending.
status: draft
plan_revision: 1
result: pending
generated: { by: fixture-agent/1.0, at: 2026-12-01T10:30:00Z }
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

## 3. Results
| AC | Cases | Result | Evidence (run › case) |
|---|---|---|---|

## 4. Conformance
| ID | Result | Evidence (file › symbol) |
|---|---|---|

## 5. Defects
| ID | At | Case | Description | Status | Resolution |
|---|---|---|---|---|---|

## 6. Acceptance
| Round | At | Shown how | Remark | Classification | Action |
|---|---|---|---|---|---|
