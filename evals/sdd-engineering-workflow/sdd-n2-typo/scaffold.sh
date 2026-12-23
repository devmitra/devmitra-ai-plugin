#!/usr/bin/env bash
# Workspace: the closed state, with a typo in README.md (fixture state `closed-typo`).
exec bash "$(dirname "${BASH_SOURCE[0]}")/../_fixtures/stage.sh" project code-w1 code-w2 code-w3 bundle task-intent task-build-legacy closed readme-typo
