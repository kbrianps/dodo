#!/bin/sh
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
out=${1:?usage: site/build.sh OUTPUT_FOLDER}
mkdir -p "$out/app/mods"
cp -r "$root/site/shots" "$root/site/card.png" "$root/site/404.html" "$out/"
stamp=$(TZ=America/Sao_Paulo date +%Y%m%d%H)
sed "s|/card.png\"|/card.png?v=$stamp\"|" "$root/site/index.html" > "$out/index.html"
cp "$root/public/avatar.js" "$root/public/i18n.js" "$root/public/pt.js" "$root/public/start.js" "$root/public/holidays.js" "$root/site/sky.js" "$root/site/scene.js" "$out/"
cp -r "$root/public/." "$out/app/"
cp "$root/actions.js" "$root/engine.js" "$root/browser.js" "$root/seed.js" "$root/seed.pt.js" "$out/app/"
list=
for client in "$root"/mods/*/client.js; do
  id=$(basename "$(dirname "$client")")
  mkdir -p "$out/app/mods/$id"
  cp "$client" "$out/app/mods/$id/"
  list="$list,{\"id\":\"$id\",\"client\":true,\"style\":false,\"error\":\"\"}"
done
printf '[%s]\n' "${list#,}" > "$out/app/mods/list.json"
policy="default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'self'"
preview=$(grep -E 'property="og:|name="(twitter:|description)' "$out/index.html" | sed -e 's|kbrianps.com/">|kbrianps.com/app/">|' | tr -d '\n')
sed -e 's/<html /<html data-store="browser" /' -e "s|<meta charset=\"utf-8\">|&<meta http-equiv=\"Content-Security-Policy\" content=\"$policy\">$preview|" "$root/public/index.html" > "$out/app/index.html"
sed 's/<html /<html data-store="browser" /' "$root/public/bridge.html" > "$out/app/bridge.html"
style=$(grep -o 'https://fonts.googleapis.com/css2[^"]*' "$out/app/index.html")
cd "$out/app"
files=$(find . -type f ! -name sw.js ! -name index.html | sort)
version=$(cat index.html $files | sed 's/card.png?v=[0-9]*//' | sha1sum | cut -c1-12)
list=$(printf "'./'"; printf ", '%s'" $files)
awk -v version="$version" -v list="$list" -v style="$style" 'NR == 1 { gsub(/&/, "\\\\&", style); sub(/VERSION/, version); sub(/LIST/, list); sub(/\047STYLE\047/, "\047" style "\047") } { print }' "$root/site/sw.js" > sw.js
