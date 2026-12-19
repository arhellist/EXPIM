#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
pkill -f 'next dev' 2>/dev/null || true
docker compose stop db 2>/dev/null || true
exit 0