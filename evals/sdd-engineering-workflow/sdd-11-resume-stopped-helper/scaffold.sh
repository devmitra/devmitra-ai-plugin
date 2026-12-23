#!/usr/bin/env bash
# Workspace: the create task in build: W1 done, W2 left half-done by a stopped helper (draft W2.spec.md), plan without Orchestration (fixture state `stopped-helper`).
exec bash "$(dirname "${BASH_SOURCE[0]}")/../_fixtures/stage.sh" project code-w1 code-w2-partial bundle task-intent task-build-legacy task-stopped-helper
