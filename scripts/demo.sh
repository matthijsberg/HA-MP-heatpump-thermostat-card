#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
npm run test:e2e
echo "Demo E2E screenshots saved in output/e2e_compiled_dark.png and output/e2e_compiled_light.png"
