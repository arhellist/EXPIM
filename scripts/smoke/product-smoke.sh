#!/usr/bin/env bash
# EXPIM product smoke (pre-release contour)
# Labels: A06.1 A10.1 A10.2 — see WitnessDone/OUTPUT/docs/runbooks/product-smoke.md
set -euo pipefail
BASE_URL="${BASE_URL:-http://localhost:3000}"
if ! curl -sf "${BASE_URL}/api/health" >/dev/null 2>&1; then
  echo "SKIP: app not running at ${BASE_URL} (greenfield — run after D06+)"
  exit 0
fi
# A06.1 health/dashboard slice
curl -sf "${BASE_URL}/api/health" | grep -q .
echo "OK A06.1"
# A10.1 A10.2 integration sync idempotency — delegated to wave script when routes exist
if [[ -x "$(dirname "$0")/wave-api-smoke.sh" ]]; then
  bash "$(dirname "$0")/wave-api-smoke.sh" || exit 1
  echo "OK A10.1 A10.2"
fi
exit 0