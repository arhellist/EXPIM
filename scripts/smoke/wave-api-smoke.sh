#!/usr/bin/env bash
# EXPIM wave API smoke — после D06+
set -euo pipefail
BASE_URL="${BASE_URL:-http://localhost:3000}"
pass=0; fail=0
check() {
  local id="$1" method="$2" path="$3" expect="${4:-200}"
  local code
  code=$(curl -sS -o /dev/null -w "%{http_code}" -X "$method" "${BASE_URL}${path}" || true)
  if [[ "$code" == "$expect" ]]; then echo "OK $id"; ((pass++)); else echo "FAIL $id $code"; ((fail++)); fi
}
check "A06.1" GET "/api/health" 200 || true
echo "pass=$pass fail=$fail"
exit $(( fail > 0 ? 1 : 0 ))