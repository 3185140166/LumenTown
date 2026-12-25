#!/usr/bin/env bash
# Compatibility wrapper for existing build callers; npm run build uses Node directly.
set -euo pipefail
project_root=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
node "$project_root/build.mjs"
