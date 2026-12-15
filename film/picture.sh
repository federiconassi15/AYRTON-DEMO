#!/usr/bin/env bash
# Run from the repository root, an output directory can be passed explicitly.
set -euo pipefail
where="${1:-work}"
mkdir -p "$where"
node film/export.mjs "$where" film 0 4500 1
python3 -u film/render.py "$where" 2560 stream | ffmpeg -nostdin -hide_banner -loglevel warning -y -f rawvideo -pix_fmt rgba -s 2560x1440 -framerate 60 -i pipe:0 -vf 'scale=1920:1080:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p' -threads 5 -c:v libx264 -preset fast -crf 15 -g 120 -color_primaries bt709 -colorspace bt709 -color_trc bt709 -movflags +faststart "$where/picture.mp4"
