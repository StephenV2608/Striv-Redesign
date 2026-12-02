#!/bin/bash
# Takes a screenshot of whatever the Roku is showing right now (dev app must be running)
# and saves it to store/roku-screens/<name>.jpg
#
#   bash tools/roku_screenshot.sh [name] [roku-ip]
#
# Asks for the Roku developer password once per run (user: rokudev).
cd "$(dirname "$0")/.."
NAME="${1:-screen-$(date +%H%M%S)}"
ROKU="${2:-192.168.0.163}"
OUT=store/roku-screens
mkdir -p "$OUT"
read -s -p "Roku developer password: " PASS; echo
# Ask the Roku to capture the screen, then download the image it made
PAGE=$(curl -s --digest -u "rokudev:$PASS" -F "mysubmit=Screenshot" -F "archive=" -F "passwd=" "http://$ROKU/plugin_inspect")
IMG=$(echo "$PAGE" | grep -oE 'pkgs/dev\.(jpg|png)\?time=[0-9]+' | head -1)
if [ -z "$IMG" ]; then
  echo "Couldn't get a screenshot (wrong password, or the app isn't running)."; exit 1
fi
EXT="${IMG#pkgs/dev.}"; EXT="${EXT%%\?*}"
curl -s --digest -u "rokudev:$PASS" -o "$OUT/$NAME.$EXT" "http://$ROKU/$IMG"
echo "Saved $OUT/$NAME.$EXT"
