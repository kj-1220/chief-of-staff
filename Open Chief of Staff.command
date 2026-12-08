#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
url='http://127.0.0.1:4317'
if ! curl -fsS "$url/api/local-planner" >/dev/null 2>&1; then
  if [[ ! -f .next-local/BUILD_ID ]]; then npm run local:build; fi
  logs="$HOME/Library/Logs/Chief of Staff"
  mkdir -p "$logs"
  runtime="$HOME/Library/Application Support/Chief of Staff/runtime"
  mkdir -p "$runtime"
  rsync -a --exclude 'cache/' .next-local node_modules scripts public next.config.js package.json "$runtime/"
  if launchctl list com.chiefofstaff.localplanner >/dev/null 2>&1; then
    launchctl remove com.chiefofstaff.localplanner
  fi
  launchctl submit -l com.chiefofstaff.localplanner -o "$logs/local.log" -e "$logs/local-error.log" -- "$(command -v node)" "$runtime/scripts/local-planner.cjs"
  for attempt in {1..80}; do
    if curl -fsS "$url/api/local-planner" >/dev/null 2>&1; then break; fi
    sleep 0.25
  done
  curl -fsS "$url/api/local-planner" >/dev/null || { echo "Unable to start the planner. See $logs/local.log"; exit 1; }
fi
open -a Firefox "$url/?workspace=Work%20Projects"
