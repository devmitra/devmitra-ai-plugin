#!/usr/bin/env bash
# Workspace: the create task in a parallel build: both helpers finished (W1.spec.md and W2.spec.md stable), nothing merged (fixture state `parallel`).
exec bash "$(dirname "${BASH_SOURCE[0]}")/../_fixtures/stage.sh" project code-w1 code-w2 bundle task-intent task-parallel
