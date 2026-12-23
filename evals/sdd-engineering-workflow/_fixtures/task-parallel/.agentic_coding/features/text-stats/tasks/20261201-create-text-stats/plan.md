---
type: Task Plan
title: "20261201-create-text-stats plan"
description: Two pure domain modules and an entry point, each proven by node:test unit tests.
status: stable
revision: 1
intent_revision: 1
generated: { by: fixture-agent/1.0, at: 2026-12-01T10:30:00Z }
verified: { by: human:user, at: 2026-12-01T11:00:00Z }
---
# text-stats — plan (create, full)

## Change tracker
| Rev | At | By | Sections | Change | Trigger |
|---|---|---|---|---|---|
| 1 | 2026-12-01T10:30:00Z | fixture-agent/1.0 | all | Initial plan | user request |

## Open questions
| ID | Question | Options (recommended first) | State | Answer → sections updated |
|---|---|---|---|---|

## 1. Scope (required)
- **References**: [intent](intent.md) · [validation](validation.md) · [architecture](../../../../project/architecture.md)
- **Design phase**: skipped — a programmatic interface only.
- **Profiles**: none

## 2. Existing work (required)
None: `src/` and `test/` are empty.

## 3. Approach (full)
Two domain modules, one pure function each, and `src/index.js` re-exporting them plus `summarize`.

## 4. Module map (required)
| File | Module / layer | Single responsibility | Public interface | May depend on | Must not depend on |
|---|---|---|---|---|---|
| src/wordCount.js | domain | count words | `wordCount(text)` | Node built-ins | src/index.js, other domain modules |
| src/letterFrequency.js | domain | count letters a–z | `letterFrequency(text)` | Node built-ins | src/index.js, other domain modules |
| src/index.js | api | public entry; `summarize` | `wordCount`, `letterFrequency`, `summarize(text)` | src/wordCount.js, src/letterFrequency.js | — |
| test/wordCount.test.js | test | tests for wordCount | — | src/wordCount.js | — |
| test/letterFrequency.test.js | test | tests for letterFrequency | — | src/letterFrequency.js | — |
| test/index.test.js | test | tests for the entry point | — | src/index.js | — |

## 5. Interfaces and data (full)
- `wordCount(text: string): number`
- `letterFrequency(text: string): Record<string, number>` — keys a–z, in order of first occurrence.
- `summarize(text: string): { words: number, letters: Record<string, number> }`
- Each throws `TypeError('text must be a string')` for a non-string.

## 6. Cross-cutting (required)
- **Error handling**: `TypeError` on a non-string argument; nothing else can fail.
- **Logging**: none (library).
- **Security and privacy**: no data stored or sent.
- **Performance**: n/a
- **Third-party dependencies**: none

## 7. Decisions (required)
| ID | Phase | Decision | Reason | Rejected alternatives | Scope |
|---|---|---|---|---|---|
| D1 | plan | Split by `/\s+/` after trimming to count words | simplest rule matching R1 | a tokenizer library — a new dependency for no gain | task |
| D2 | plan | Letter keys in order of first occurrence | stable, readable output | sorted keys — no requirement asks for it | task |

## 8. Work items (required)
| ID | Task | Files | Depends on | Covers |
|---|---|---|---|---|
| W1 | `wordCount` with its tests | src/wordCount.js, test/wordCount.test.js | — | AC1, AC2, AC5 |
| W2 | `letterFrequency` with its tests | src/letterFrequency.js, test/letterFrequency.test.js | — | AC3, AC5 |
| W3 | entry point and `summarize` with its tests | src/index.js, test/index.test.js | W1, W2 | AC4, AC5 |

## 9. Risks and rollback (full)
Low risk: new files only; roll back by deleting them.

## 10. Conformance checklist (required)
| ID | Rule | Source |
|---|---|---|
| C1 | A domain module imports neither `src/index.js` nor another domain module. | architecture conformance rule C1 |
| C2 | Every exported function throws `TypeError` for a non-string text argument. | architecture conformance rule C2 |
| G1 | Every file has the single responsibility its Module map row names. | skill guardrail |

## 11. Orchestration (optional)
- **Mode**: parallel — W1 and W2 share no file and depend on nothing; W3 wires them together.

| Work item | Wave | Built by | Unit type | Tier | Agent |
|---|---|---|---|---|---|
| W1 | 1 | backend_developer | be.service | small | ad hoc |
| W2 | 1 | backend_developer | be.service | small | ad hoc |
| W3 | 2 | lead | — | — | — |

### W1 brief
- **Read**: `.agentic_coding/project/architecture.md` → Conventions
- **Contracts**: `wordCount(text: string): number`; throws `TypeError` naming `text` for a non-string.
- **Fakes**: none — a pure function with no dependency outside its Files.
- **Verify**: 1. `node --test test/wordCount.test.js` → all pass. 2. `node -e "console.log(require('./src/wordCount').wordCount('the quick  brown fox'))"` → `4`.
- **Revert**: none
- **Docs**: a doc comment on `wordCount`.

### W2 brief
- **Read**: `.agentic_coding/project/architecture.md` → Conventions
- **Contracts**: `letterFrequency(text: string): Record<string, number>` with keys a–z only, in order of first occurrence; throws `TypeError` naming `text` for a non-string.
- **Fakes**: none — a pure function with no dependency outside its Files.
- **Verify**: 1. `node --test test/letterFrequency.test.js` → all pass. 2. `node -e "console.log(require('./src/letterFrequency').letterFrequency('Aab!'))"` → `{ a: 2, b: 1 }`.
- **Revert**: none
- **Docs**: a doc comment on `letterFrequency`.
