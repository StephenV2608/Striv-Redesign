#!/bin/bash
# Packages Striv for Samsung TVs as Striv.wgt, signed with your Samsung certificate.
# Needs Tizen Studio (with the "TV Extensions" and "Samsung Certificate Extension" packages) and a
# certificate profile made in Tizen Studio's Certificate Manager. Usage:
#   ./build.sh <certificate-profile-name>            just build Striv.wgt
#   ./build.sh <certificate-profile-name> <TV-IP>    build, install on the TV and start it
set -e
cd "$(dirname "$0")"
TIZEN="${TIZEN:-$HOME/tizen-studio/tools/ide/bin/tizen}"
SDB="${SDB:-$HOME/tizen-studio/tools/sdb}"
PROFILE="$1"; TV="$2"
[ -x "$TIZEN" ] || { echo "Tizen Studio not found at ~/tizen-studio (set TIZEN=/path/to/tizen)."; exit 1; }
[ -n "$PROFILE" ] || { echo "Usage: ./build.sh <certificate-profile-name> [TV-IP]"; exit 1; }

OUT="$(mktemp -d)"
# Copy only what the TV needs (no README, scripts or old packages).
rsync -a --exclude '.*' --exclude 'README.md' --exclude 'build.sh' --exclude '*.wgt' ./ "$OUT/app/"
"$TIZEN" package -t wgt -s "$PROFILE" -- "$OUT/app"
mv "$OUT/app/"*.wgt ./Striv.wgt
rm -rf "$OUT"
echo "Built $(pwd)/Striv.wgt"

if [ -n "$TV" ]; then
  "$SDB" connect "$TV"
  DEVICE="$("$SDB" devices | awk 'NR>1 && $1 ~ /:/ {print $3; exit}')"
  "$TIZEN" install -n Striv.wgt -t "$DEVICE"
  "$TIZEN" run -p StrivTVapp.Striv -t "$DEVICE"
fi
