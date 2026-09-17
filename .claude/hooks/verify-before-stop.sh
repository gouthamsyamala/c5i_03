#!/bin/bash
# .claude/hooks/verify-before-stop.sh
#
# Blocks Claude from ending its turn until:
#   1. The test suite passes.
#   2. Every exported function added/changed in this session has a
#      one-line comment directly above it (a lightweight docstring
#      check, not a full doc-coverage tool).
#
# Wired up via .claude/settings.json under hooks.Stop.

set -euo pipefail

INPUT=$(cat)

# Critical: without this guard, a blocked stop causes Claude to try
# to finish again, which re-fires this same hook, which blocks
# again — forever. Always check this first, before any other logic.
ALREADY_BLOCKED=$(echo "$INPUT" | jq -r '.stop_hook_active // false')
if [ "$ALREADY_BLOCKED" = "true" ]; then
  exit 0
fi

cd "$(dirname "$0")/../.."

# --- Check 1: tests pass -----------------------------------------
if ! npm run test --silent > /tmp/pipelineflow-stop-hook-tests.log 2>&1; then
  CLEAN_LOG=$(sed -E 's/\x1b\[[0-9;]*[a-zA-Z]//g' /tmp/pipelineflow-stop-hook-tests.log | tail -n 15)
  REASON="Tests are failing. Fix them before finishing. See the tail below:
${CLEAN_LOG}"
  jq -n --arg reason "$REASON" '{"decision":"block","reason":$reason}'
  exit 0
fi

# --- Check 2: every exported function has a one-line comment above it
# Looks at .ts files with uncommitted changes, and checks each
# "export function" / "export async function" line has a non-empty
# comment line directly above it.
MISSING=""
CHANGED_TS_FILES=$(git diff --name-only --diff-filter=ACM -- '*.ts' '*.tsx' 2>/dev/null || true)
for FILE in $CHANGED_TS_FILES; do
  [ -f "$FILE" ] || continue
  # Process substitution (< <(...)), not a pipe, so MISSING set below
  # actually survives outside the loop instead of dying in a subshell.
  while IFS= read -r HIT; do
    MISSING="${MISSING}${HIT}
"
  done < <(awk '
    /^export (async )?function/ { if (prev !~ /^\/\//) print FILENAME":"NR": "$0 }
    { prev = $0 }
  ' "$FILE")
done

if [ -n "${MISSING:-}" ]; then
  REASON="These exported functions are missing a one-line comment directly above them:\n${MISSING}"
  jq -n --arg reason "$REASON" '{"decision":"block","reason":$reason}'
  exit 0
fi

exit 0
