#!/bin/sh
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
out=${1:?usage: site/build.sh OUTPUT_FOLDER}
mkdir -p "$out/app/mods"
cp -r "$root/site/index.html" "$root/site/shots" "$out/"
cp "$root/public/avatar.js" "$root/public/i18n.js" "$root/public/pt.js" "$out/"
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
sed -e 's/<html /<html data-store="browser" /' -e "s|<meta charset=\"utf-8\">|&<meta http-equiv=\"Content-Security-Policy\" content=\"$policy\">|" "$root/public/index.html" > "$out/app/index.html"
