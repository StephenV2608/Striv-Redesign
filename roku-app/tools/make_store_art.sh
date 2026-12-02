#!/bin/bash
# Renders the Roku poster, app icons and splash screens from store/art/poster.html
# with headless Chrome, and copies them into the app.
#
#   bash tools/make_store_art.sh
set -e
cd "$(dirname "$0")/.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROFILE=$(mktemp -d)
PAGE="file://$PWD/store/art/poster.html"
OUT=store/poster
mkdir -p "$OUT"

render() {   # file, width, height, extra query
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files \
    --user-data-dir="$PROFILE" --window-size="$2,$3" --virtual-time-budget=15000 \
    --screenshot="$1" "$PAGE?w=$2&h=$3$4" >/dev/null 2>&1
  echo "  $1 ($2x$3)"
}

echo "Rendering store art..."
render "$OUT/striv-tv-poster-540x405.png" 540 405
# Chrome won't open a window smaller than ~500px, so render the HD icon big and shrink it
render "$OUT/hd-src.png" 580 436 "&small=1"
sips -z 218 290 "$OUT/hd-src.png" --out "$OUT/striv-tv-poster-290x218.png" >/dev/null && rm "$OUT/hd-src.png"
render "$OUT/striv-tv-splash-1920x1080.png" 1920 1080 "&splash=1"
render "$OUT/striv-tv-splash-1280x720.png" 1280 720 "&splash=1"
rm -rf "$PROFILE"

# Same art is used inside the app (Roku home-screen icon + launch splash)
cp "$OUT/striv-tv-poster-540x405.png" app/images/icon_fhd.png
cp "$OUT/striv-tv-poster-290x218.png" app/images/icon_hd.png
cp "$OUT/striv-tv-splash-1920x1080.png" app/images/splash_fhd.png
cp "$OUT/striv-tv-splash-1280x720.png" app/images/splash_hd.png
echo "Copied into app/images/"
