#!/usr/bin/env bash
# Workspace: the create task with an approved intent and no plan (fixture state `intent-approved`).
exec bash "$(dirname "${BASH_SOURCE[0]}")/../_fixtures/stage.sh" project bundle task-intent
