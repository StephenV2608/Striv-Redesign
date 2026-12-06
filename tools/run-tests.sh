#!/bin/bash
# Runs tests/run.html in headless Chrome and prints the RESULT line. Exit 1 on failure.
cd "$(dirname "$0")/.."
PORT=8643
if ! curl -s -o /dev/null "http://localhost:$PORT/"; then
  python3 -m http.server $PORT >/dev/null 2>&1 &
  for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null "http://localhost:$PORT/" && break; sleep 0.3; done
fi
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
OUT=$("$CHROME" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --autoplay-policy=no-user-gesture-required \
  --virtual-time-budget=30000 --dump-dom "http://localhost:$PORT/tests/run.html${1:+?only=$1}" 2>/dev/null)
echo "$OUT" | perl -0ne 'print $1 if /<pre id="result">(.*?)<\/pre>/s' | sed 's/&amp;/\&/g; s/&lt;/</g; s/&gt;/>/g'; echo
echo "$OUT" | grep -q "RESULT PASS" || exit 1
