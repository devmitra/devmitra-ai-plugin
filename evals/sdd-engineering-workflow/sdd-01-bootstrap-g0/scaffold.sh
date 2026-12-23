#!/usr/bin/env bash
# Workspace: textkit with its code built, no bundle (fixture state `no-bundle`).
exec bash "$(dirname "${BASH_SOURCE[0]}")/../_fixtures/stage.sh" project code-w1 code-w2 code-w3
