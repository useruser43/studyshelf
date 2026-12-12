#!/usr/bin/env bash
# Upload a title's files to the R2 bucket "studyledge-files", which is served
# at https://files.studyledge.com (see src/data/storage.ts).
#
# Big titles live outside git, in ~/Documents/studyledge-files/, laid out like
# the bucket:
#   apps/<slug>/...        an HTML5 title (index.html at the top)
#   flash/<slug>.swf       a Flash title
#
# Usage:
#   scripts/r2-upload.sh apps/<slug>       upload one HTML5 title folder
#   scripts/r2-upload.sh flash/<slug>.swf  upload one Flash file
# Then add the slug to inStorage in src/data/storage.ts and push.
# Needs `npx wrangler login` once.
set -euo pipefail
BUCKET=studyledge-files
ROOT="${FILES_ROOT:-$HOME/Documents/studyledge-files}"
target="${1:?give apps/<slug> or flash/<slug>.swf}"
[ -e "$ROOT/$target" ] || { echo "not found: $ROOT/$target" >&2; exit 1; }

type_for() {
  case "${1,,}" in
    *.html|*.htm) echo 'text/html; charset=utf-8' ;;
    *.js|*.mjs) echo 'text/javascript' ;;
    *.css) echo 'text/css' ;;
    *.json) echo 'application/json' ;;
    *.wasm) echo 'application/wasm' ;;
    *.png) echo 'image/png' ;;
    *.jpg|*.jpeg) echo 'image/jpeg' ;;
    *.gif) echo 'image/gif' ;;
    *.webp) echo 'image/webp' ;;
    *.svg) echo 'image/svg+xml' ;;
    *.ico) echo 'image/x-icon' ;;
    *.mp3) echo 'audio/mpeg' ;;
    *.ogg) echo 'audio/ogg' ;;
    *.m4a) echo 'audio/mp4' ;;
    *.wav) echo 'audio/wav' ;;
    *.mp4) echo 'video/mp4' ;;
    *.webm) echo 'video/webm' ;;
    *.woff2) echo 'font/woff2' ;;
    *.woff) echo 'font/woff' ;;
    *.ttf) echo 'font/ttf' ;;
    *.swf) echo 'application/x-shockwave-flash' ;;
    *.txt) echo 'text/plain; charset=utf-8' ;;
    *) echo 'application/octet-stream' ;;
  esac
}

export BUCKET ROOT
put_one() {
  f="$1"; key="${f#"$ROOT"/}"
  for try in 1 2 3; do
    npx wrangler r2 object put "$BUCKET/$key" --file "$f" --content-type "$(type_for "$f")" \
      --cache-control 'public, max-age=86400' --remote >/dev/null 2>&1 && { echo ok; return 0; }
    sleep 3
  done
  echo "FAILED $key" >&2; return 1
}
export -f put_one type_for
total=$(find "$ROOT/$target" -type f | wc -l)
done=$(find "$ROOT/$target" -type f -print0 | xargs -0 -n1 -P "${JOBS:-8}" bash -c 'put_one "$0"' | wc -l)
echo "$done of $total files uploaded to $BUCKET/$target"
[ "$done" -eq "$total" ]
