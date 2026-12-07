#!/usr/bin/env bash
# Extract the approved FOR Academy motion elements (transparent MOV) into PNG frames under public/brand/.
# Usage: scripts/brand-frames.sh /path/to/hq   (the company repo, which holds brand/motion/videos/)
set -euo pipefail
HQ="${1:?path to the hq repo}"
SRC="$HQ/brand/motion/videos/academy"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/brand"
declare -A FILES=(
  [intro]="01-intro/for-academy-intro-16x9-alpha.mov"
  [outro]="06-outro/for-academy-outro-16x9-alpha.mov"
  [cover]="05-transition/for-academy-transition-16x9-cover-alpha.mov"
  [bar]="05-transition/for-academy-transition-16x9-bar-alpha.mov"
)
for k in "${!FILES[@]}"; do
  mkdir -p "$OUT/$k"; rm -f "$OUT/$k"/*.png
  ffmpeg -loglevel error -y -i "$SRC/${FILES[$k]}" -pix_fmt rgba "$OUT/$k/%03d.png"
  echo "$k: $(ls "$OUT/$k" | wc -l) frames"
done
