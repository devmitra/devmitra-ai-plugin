#!/usr/bin/env bash
# Workspace: the create task with an approved intent and a plan in review (G2 pending), in the committed-release format (fixture state `plan-review`).
exec bash "$(dirname "${BASH_SOURCE[0]}")/../_fixtures/stage.sh" project bundle bundle-legacy task-intent task-plan-review
