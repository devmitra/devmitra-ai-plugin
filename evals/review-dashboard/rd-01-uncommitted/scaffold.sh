#!/usr/bin/env bash
# Workspace: pricekit, fixture state `uncommitted`.
exec bash "$(dirname "${BASH_SOURCE[0]}")/../_fixtures/stage.sh" uncommitted
