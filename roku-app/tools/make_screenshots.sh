#!/bin/bash
# Captures 1920x1080 Roku Channel Store screenshots from the browser preview,
# using live striv.tv data. Needs Google Chrome. Writes store/screenshots/*.png.
#
#   bash tools/make_screenshots.sh
#
# The preview must be running:  python3 -m http.server 8765 --directory preview
set -e
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT=store/screenshots
PROFILE=$(mktemp -d)          # throwaway Chrome profile (doesn't touch yours)
mkdir -p "$OUT"
BASE="http://localhost:8765/index.html?shot=1"

shot() {   # name, extra query
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --mute-audio \
    --user-data-dir="$PROFILE" --window-size=1920,1080 --virtual-time-budget=40000 \
    --screenshot="$OUT/$1.png" "$BASE&$2" >/dev/null 2>&1
  echo "  $OUT/$1.png"
}

echo "Capturing screenshots..."
shot 1-home-coming-up   "keys=right,right"
shot 2-home-replays     "keys=down,right"
shot 3-school-streams   "school=milford"
shot 4-event-streams    "keys=right,right,ok"
shot 5-schedule         "tab=1"
shot 6-schools          "tab=2"
rm -rf "$PROFILE"
