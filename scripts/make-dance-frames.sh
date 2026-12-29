#!/usr/bin/env bash
# يحوّل فيديو الرقصة لسلسلة صور للموقع.
# الاستعمال:
#   bash scripts/make-dance-frames.sh dance-vertical.mp4 dance-horizontal.mp4
# النتيجة: public/media/moments/dance/mobile/001.webp … 048.webp
#          public/media/moments/dance/desktop/001.webp … 048.webp
#          public/media/moments/first-dance-poster.jpg
set -euo pipefail
VERT="${1:?vertical video (9:16)}"
HORIZ="${2:-$1}"
COUNT=48
OUT=public/media/moments/dance

make() {
  local src="$1" dir="$2" size="$3" q="$4"
  mkdir -p "$OUT/$dir"
  rm -f "$OUT/$dir"/*.webp
  local dur
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  # 48 صورة موزّعة على طول الفيديو
  ffmpeg -hide_banner -loglevel error -i "$src" \
    -vf "fps=${COUNT}/${dur},scale=${size}:force_original_aspect_ratio=increase,crop=${size/x/:}" \
    -frames:v "$COUNT" -c:v libwebp -quality "$q" -compression_level 6 "$OUT/$dir/%03d.webp"
  echo "$dir: $(ls "$OUT/$dir" | wc -l) frames, $(du -sh "$OUT/$dir" | cut -f1)"
}

make "$VERT" mobile 720x1280 60
make "$HORIZ" desktop 1280x720 66
ffmpeg -hide_banner -loglevel error -y -i "$OUT/desktop/001.webp" -q:v 4 public/media/moments/first-dance-poster.jpg
echo "Done. Set moments.firstDance.enabled and frames.enabled to true in invitation.config.ts"
