#!/usr/bin/env bash
# Workspace: the create task in build, W1 done, in the committed-release format (no build.spec.md, no Orchestration) (fixture state `build-legacy`).
exec bash "$(dirname "${BASH_SOURCE[0]}")/../_fixtures/stage.sh" project code-w1 bundle bundle-legacy task-intent task-build-legacy
