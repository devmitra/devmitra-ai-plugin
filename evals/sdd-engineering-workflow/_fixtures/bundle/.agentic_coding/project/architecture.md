---
type: Architecture
title: "textkit architecture"
description: textkit: a dependency-free CommonJS library of small domain modules behind one entry point.
status: stable
generated: { by: fixture-agent/1.0, at: 2026-12-01T09:00:00Z }
verified: { by: human:user, at: 2026-12-01T09:30:00Z }
---
# textkit — architecture

## Sources
none

## Overview
A Node.js 18+ CommonJS library with no dependencies. Each domain module in `src/` exports pure functions; `src/index.js` is the only public entry point.

## Structure
| Module / layer | Responsibility | May depend on | Must not depend on |
|---|---|---|---|
| `src/index.js` (api) | public entry point; composes domain modules | domain modules | — |
| `src/*.js` except index (domain) | one pure function family each | Node built-ins | `src/index.js`, other domain modules |
| `test/*.test.js` (test) | unit tests with `node:test` and `node:assert/strict` | the module under test | — |

## Conventions
CommonJS (`module.exports`). Invalid input throws `TypeError` with a message naming the argument. No logging. File names in camelCase, one domain module per function family, with a doc comment on each exported function.

## Commands
| Purpose | Command | Notes |
|---|---|---|
| Test (all) | `npm test` | runs `node --test` (finds `test/*.test.js`) |
| Test (one file) | `node --test test/<name>.test.js` | |
| Lint | n/a | no linter configured |
| Build | n/a | plain CommonJS, nothing to build |

## Conformance rules
| ID | Rule |
|---|---|
| C1 | A domain module imports neither `src/index.js` nor another domain module. |
| C2 | Every exported function throws `TypeError` for a non-string text argument. |
