#!/usr/bin/env bash
# Workspace: textkit with a bundle whose create task is closed and whose feature spec is written (fixture state `closed`).
exec bash "$(dirname "${BASH_SOURCE[0]}")/../_fixtures/stage.sh" project code-w1 code-w2 code-w3 bundle task-intent task-build-legacy closed
