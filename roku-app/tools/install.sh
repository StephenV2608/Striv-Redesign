#!/bin/bash
# Rebuilds striv-tv-roku.zip from app/ and installs it on a Roku in Developer Mode.
#
#   bash tools/install.sh [roku-ip]        (default 192.168.0.163)
#
# Asks for the Roku developer password (user: rokudev).
cd "$(dirname "$0")/.."
ROKU="${1:-192.168.0.163}"
(cd app && rm -f ../striv-tv-roku.zip && zip -qr ../striv-tv-roku.zip . -x '.*' -x '*/.*') || exit 1
echo "Built striv-tv-roku.zip - installing on $ROKU ..."
curl -s --digest -u rokudev -F "mysubmit=Install" -F "archive=@striv-tv-roku.zip" "http://$ROKU/plugin_install" \
  | sed 's/<[^>]*>//g' | grep -oiE "(Install (Success|Failure)[^.]*|Identical to previous version[^.]*|Unauthorized)" | head -3
echo "Done. If the TV shows the app, it worked. Otherwise check the debug console: telnet $ROKU 8085"
