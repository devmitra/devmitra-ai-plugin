---
type: Feature Spec
title: "text-stats spec"
description: Word counts and letter frequencies for a text, with one summary call.
status: stable
coverage: full
generated: { by: fixture-agent/1.0, at: 2026-12-02T16:00:00Z }
---
# text-stats — spec

## Purpose
Lets developers get simple statistics about a text from a dependency-free library.

## Requirements
- **R1** (must): When given a text, the library shall return its number of words, a word being a run of non-whitespace characters.
- **R2** (must): When given a text, the library shall return how many times each letter a–z occurs, ignoring case and every other character.
- **R3** (must): The library shall offer one call that returns both results for a text.
- **R4** (must): When the text is not a string, the library shall throw a `TypeError`.

## Acceptance criteria
1. **AC1** (R1): Given "the quick  brown fox", when words are counted, then the result is 4 — proven by [20261201-create-text-stats V1](tasks/20261201-create-text-stats/validation.md)
2. **AC2** (R1): Given "" or "   ", when words are counted, then the result is 0 — proven by [20261201-create-text-stats V1](tasks/20261201-create-text-stats/validation.md)
3. **AC3** (R2): Given "Aab!", when letters are counted, then the result is { a: 2, b: 1 } — proven by [20261201-create-text-stats V2](tasks/20261201-create-text-stats/validation.md)
4. **AC4** (R3): Given "Hi hi", when the summary is requested, then the result is { words: 2, letters: { h: 2, i: 2 } } — proven by [20261201-create-text-stats V3](tasks/20261201-create-text-stats/validation.md)
5. **AC5** (R4): Given 42, when any of the three calls is made, then a `TypeError` is thrown — proven by [20261201-create-text-stats V4](tasks/20261201-create-text-stats/validation.md)

## Module map
| File | Module / layer | Responsibility | Public interface |
|---|---|---|---|
| src/wordCount.js | domain | count words | `wordCount(text)` |
| src/letterFrequency.js | domain | count letters a–z | `letterFrequency(text)` |
| src/index.js | api | public entry; `summarize` | `wordCount`, `letterFrequency`, `summarize(text)` |

## Interfaces and data
- `wordCount(text: string): number`
- `letterFrequency(text: string): Record<string, number>` — keys a–z, in order of first occurrence.
- `summarize(text: string): { words: number, letters: Record<string, number> }`
- Each throws `TypeError('text must be a string')` for a non-string.

## Decisions
| Decision | Reason | Source |
|---|---|---|
| Split by `/\s+/` after trimming to count words | simplest rule matching R1 | [20261201-create-text-stats D1](tasks/20261201-create-text-stats/plan.md) |
| Letter keys in order of first occurrence | stable, readable output | [20261201-create-text-stats D2](tasks/20261201-create-text-stats/plan.md) |

## How to validate
`npm test` runs every case (V1–V4). No manual checks.

## Known limitations
Only the letters a–z are counted; other letters are ignored (out of scope).

## Source tasks
* [20261201-create-text-stats](tasks/20261201-create-text-stats/status.md) - create: Word and letter statistics for a text.
