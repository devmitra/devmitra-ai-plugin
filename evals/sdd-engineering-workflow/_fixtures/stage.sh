#!/usr/bin/env bash
# Stages an eval workspace: copies the named fixture layers, in order, into the current directory
# (a later layer overwrites an earlier one's files). Each case's scaffold.sh calls it with its layers;
# `claude plugin eval --scaffold` runs that script in the run's empty workspace.
set -euo pipefail
F="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
[ "$#" -gt 0 ] || { echo "stage.sh: name at least one fixture layer" >&2; exit 2; }
repo_of() { git -C "$1" rev-parse --show-toplevel 2>/dev/null || true; }
fixture_repo="$(repo_of "$F")"
if [ -n "$fixture_repo" ] && [ "$(repo_of .)" = "$fixture_repo" ]; then
  echo "stage.sh: refusing to stage into $fixture_repo; run it in an empty directory" >&2
  exit 2
fi
for layer in "$@"; do
  [ -d "$F/$layer" ] || { echo "stage.sh: no fixture layer '$layer' in $F" >&2; exit 2; }
  cp -R "$F/$layer/." .
done
