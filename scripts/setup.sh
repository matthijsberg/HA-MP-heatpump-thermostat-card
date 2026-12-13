#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm install --no-fund --no-audit
npm run typecheck
npm run build
npm test
echo "Setup & build complete."
