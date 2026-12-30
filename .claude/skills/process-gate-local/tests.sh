#!/bin/sh
# Every first-party test suite, for the merge gate (PROCESS_GATE_TEST_CMD).
# Left out: apps/learn/course/langgraph-example and labs/tests/test_graphs.py,
# which need the course's own LangGraph packages, and the Playwright suite in
# e2e/, which CI runs in .github/workflows/e2e.yml.
set -eu
cd "$(git rev-parse --show-toplevel)"

pnpm test
(cd apps/demo && node --test --import ./test/support/register.mjs test/*.test.mjs)
(
  cd apps/friendsof
  # pnpm adds itself to this lockfile while installing, so put the file back.
  keep="$(mktemp)"
  cp pnpm-lock.yaml "$keep"
  trap 'cp "$keep" pnpm-lock.yaml; rm -f "$keep"' EXIT
  pnpm install --frozen-lockfile
  ./node_modules/.bin/tsx --conditions=react-server --test test/*.test.ts
)
(cd apps/learn/course/labs && python3 -m unittest tests.test_core)
(cd apps/learn/course/starter-labs && python3 -m unittest)
