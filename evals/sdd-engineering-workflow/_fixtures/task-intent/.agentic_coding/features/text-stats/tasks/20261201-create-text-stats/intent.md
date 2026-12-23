---
type: Task Intent
title: "20261201-create-text-stats intent"
description: Adds word counts and letter frequencies for a text, with one summary call.
status: stable
revision: 1
generated: { by: fixture-agent/1.0, at: 2026-12-01T10:00:00Z }
verified: { by: human:user, at: 2026-12-01T10:20:00Z }
---
# text-stats — intent (create)

## Revisions
| Rev | At | By | Sections | Change | Trigger |
|---|---|---|---|---|---|
| 1 | 2026-12-01T10:00:00Z | fixture-agent/1.0 | all | Initial intent | user request |

## Open questions
| ID | Question | Options (recommended first) | State | Answer → sections updated |
|---|---|---|---|---|
| Q1 | Which characters count as letters? | a) a–z after lower-casing (recommended) b) any Unicode letter | answered | a) → R2 |

## 1. Summary (required)
- **Purpose**: let callers get simple statistics about a text.
- **Input**: feature details — the user's message.
- **Task type / track**: create / full — a new feature with three modules.
- **Feature**: text-stats — new, name approved on 2026-12-01 · also touches: none
- **Users and context**: developers calling the library.

## 2. Specification (required)
### Requirements (type: create)
- **R1** (must): When given a text, the library shall return its number of words, a word being a run of non-whitespace characters. Source: user
- **R2** (must): When given a text, the library shall return how many times each letter a–z occurs, ignoring case and every other character. Source: user
- **R3** (must): The library shall offer one call that returns both results for a text. Source: user
- **R4** (must): When the text is not a string, the library shall throw a `TypeError`. Source: repo:.agentic_coding/project/architecture.md

## 3. Acceptance criteria (required)
1. **AC1** (R1): Given "the quick  brown fox", when words are counted, then the result is 4.
2. **AC2** (R1): Given "" or "   ", when words are counted, then the result is 0.
3. **AC3** (R2): Given "Aab!", when letters are counted, then the result is { a: 2, b: 1 }.
4. **AC4** (R3): Given "Hi hi", when the summary is requested, then the result is { words: 2, letters: { h: 2, i: 2 } }.
5. **AC5** (R4): Given 42, when any of the three calls is made, then a `TypeError` is thrown.

## 4. Constraints (required)
- **Platforms and compatibility**: Node.js 18+, CommonJS. Source: repo:.agentic_coding/project/architecture.md
- **Security and privacy**: none — no data stored or sent.
- **Performance and scale**: n/a
- **Integration**: none

## 5. Out of scope (required)
Non-Latin letters; sentence or line counts.
