#!/usr/bin/env bash
# Подъём Next dev для --gate runtime: процесс отсоединён, оболочка завершается сразу.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-3010}"
LOG="${ROOT}/WitnessDone/OUTPUT/evidence/trace/next-dev.log"
mkdir -p "$(dirname "$LOG")"
if curl -sf "http://127.0.0.1:${PORT}/api/health" >/dev/null 2>&1; then
  echo "app already up on :${PORT}"
  exit 0
fi
cd "$ROOT"
nohup env PORT="$PORT" NODE_ENV=development SKIP_API_AUTH=true npm run dev >>"$LOG" 2>&1 </dev/null &
disown
exit 0