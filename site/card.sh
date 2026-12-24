#!/bin/sh
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
out=${1:?usage: site/card.sh OUTPUT_FILE}
export TZ=America/Sao_Paulo
python3 -m http.server 3799 --bind 127.0.0.1 --directory "$root" >/dev/null 2>&1 &
server=$!
trap 'kill $server' EXIT
sleep 1
npx -y playwright-core@1.66.1 screenshot --channel=chrome --viewport-size=1200,630 --wait-for-selector='body[data-ready]' http://127.0.0.1:3799/site/card.html "$out"
