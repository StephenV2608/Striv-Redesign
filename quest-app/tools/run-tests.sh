#!/bin/bash
# Runs tests/run.html in headless Chrome. The page reports its result to a private test server
# (port 8644) as a request to /__result?..., which this script reads from the server log.
# Usage: tools/run-tests.sh [test-file-name]     Exit 1 on failure.
cd "$(dirname "$0")/.."
PORT=8644
LOG=$(mktemp -t strivtest)
python3 tools/devserver.py $PORT >"$LOG" 2>&1 &
SERVER=$!
for i in $(seq 20); do curl -s -o /dev/null "http://localhost:$PORT/" && break; sleep 0.2; done
PROFILE=$(mktemp -d -t strivchrome)
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --user-data-dir="$PROFILE" --use-angle=swiftshader --enable-unsafe-swiftshader \
  --autoplay-policy=no-user-gesture-required --remote-debugging-port=0 \
  "http://localhost:$PORT/tests/run.html?report=1${1:+&only=$1}" >/dev/null 2>&1 &
CHROMEPID=$!
LINE=""
for i in $(seq ${TEST_TIMEOUT:-120}); do
  LINE=$(grep -o '/__result?[^ ]*' "$LOG" | head -1)
  [ -n "$LINE" ] && break
  sleep 0.5
done
kill $CHROMEPID $SERVER 2>/dev/null; wait $CHROMEPID $SERVER 2>/dev/null
rm -rf "$PROFILE"
if [ -z "$LINE" ]; then echo "RESULT FAIL timed out (no report from the test page)"; rm -f "$LOG"; exit 1; fi
python3 -c 'import sys,urllib.parse;print(urllib.parse.unquote(sys.argv[1].split("?",1)[1]))' "$LINE"
rm -f "$LOG"
echo "$LINE" | grep -q "RESULT%20PASS" || exit 1
