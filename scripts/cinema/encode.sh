#!/bin/bash
# Picture masters stay outside the deployable site. MP4 headers go first for range playback.
set -euo pipefail
ff=${FFMPEG:-ffmpeg}
cache=${CINEMA_CACHE:-.tools/cinema}
web=${CINEMA_WEB:-public/portfolio/cinema}
mkdir -p "$cache/masters" "$web"
case "${1:-trio}" in
  runtian) films=(runtian) ;;
  trio) films=(ambre sector zippa) ;;
  all) films=(runtian ambre sector zippa) ;;
  *) echo "Use runtian, trio or all" >&2; exit 2 ;;
esac
for name in "${films[@]}"; do
  case "$name" in
    runtian) poster=24.69 ;;
    ambre) poster=11.8 ;;
    sector) poster=11.92 ;;
    zippa) poster=10.26 ;;
  esac
  "$ff" -nostdin -y -v error -i "$cache/$name-picture.mp4" -i "$cache/$name.wav" \
    -map 0:v -map 1:a -metadata title="$name | Concept film" -c:v copy -c:a aac -b:a 256k -movflags +faststart "$cache/masters/$name.mp4"
  "$ff" -nostdin -y -v error -i "$cache/$name-picture.mp4" -i "$cache/$name.wav" \
    -map 0:v -map 1:a -metadata title="$name | Concept film" \
    -vf "scale=1920:1080:flags=lanczos" -c:v libx264 -crf 19 -maxrate 7800k -bufsize 12M -preset medium -profile:v high -level:v 4.1 -pix_fmt yuv420p -g 60 -c:a aac -b:a 192k -movflags +faststart "$web/$name.mp4"
  "$ff" -nostdin -y -v error -ss "$poster" -i "$web/$name.mp4" -vf "scale=1440:-2" -frames:v 1 -c:v libwebp -quality 90 "$web/$name.webp"
  case "$name" in
    runtian) shots=(1.46 4.95 7.35 9.67 13.08 16.78 21.18 28.31) ;;
    ambre) shots=(1.1 4.6 8.4 14.8) ;;
    sector) shots=(1.3 4.0 8.2 14.5) ;;
    zippa) shots=(0.8 3.1 5.4 14.4) ;;
  esac
  for i in "${!shots[@]}"; do
    "$ff" -nostdin -y -v error -ss "${shots[i]}" -i "$web/$name.mp4" -vf "scale=600:-2" -frames:v 1 -c:v libwebp -quality 84 "$web/$name-$i.webp"
  done
  echo "Wrote $name"
done

if [ "${#films[@]}" = 1 ]; then exit 0; fi

# Join the silent video streams without transcoding. Encode the continuous audio once.
for name in "${films[@]}"; do
  echo "file '$name-picture.mp4'"
done > "$cache/pictures.ffconcat"
for name in "${films[@]}"; do
  echo "file '$name.wav'"
done > "$cache/scores.ffconcat"
"$ff" -nostdin -y -v error -f concat -i "$cache/pictures.ffconcat" -f concat -i "$cache/scores.ffconcat" \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -metadata title="Commercial Concepts | Leo Portfolio" "$cache/masters/Commercial-Concepts.mp4"
