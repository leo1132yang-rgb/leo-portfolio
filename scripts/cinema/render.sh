#!/bin/bash
# Run at the repository root on macOS with Swift, Metal and an FFmpeg build with libx264.
set -euo pipefail
film=${1:?Use sector, ambre, zippa or runtian}
case "$film" in
 sector|ambre|zippa) frames=480 ;;
 runtian) frames=900 ;;
 *) exit 2 ;;
esac
cache=${CINEMA_CACHE:-.tools/cinema}
mkdir -p "$cache" public/portfolio/cinema
ff=${FFMPEG:-ffmpeg}
if [ ! -x "$cache/render" ] || [ scripts/cinema/render.swift -nt "$cache/render" ]; then
  swiftc -O scripts/cinema/render.swift -o "$cache/render"
fi
render_frames() {
  if [ "$film" = runtian ]; then
    "${PY3:-python3}" scripts/cinema/runtian_plates.py 3840 2160 0 "$frames" | "$cache/render" "$film" 3840 2160 0 "$frames" 4
  else
    "$cache/render" "$film" 3840 2160 0 "$frames" 4
  fi
}
render_frames | "$ff" -v error -y -f rawvideo -pixel_format rgba -video_size 3840x2160 -framerate 30 -i - \
  -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 \
  -c:v libx264 -threads 9 -preset fast -crf 15 -g 60 -an "$cache/$film-picture.mp4"
