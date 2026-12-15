#!/usr/bin/env bash
# Native 9:16 cameras. Run after finish.sh has written mix.wav.
set -euo pipefail
where="${1:-work}"
output="${2:-$where/FED-002-Portrait.mp4}"
dst="$where/portrait"
node film/export.mjs "$dst" portrait 0 1800 1
ffmpeg -v error -y -i "$where/mix.wav" -filter_complex "[0:a]atrim=2:6,asetpts=PTS-STARTPTS,afade=in:d=0.2,afade=out:st=3.92:d=0.08[a];[0:a]atrim=9.5:22,asetpts=PTS-STARTPTS,afade=in:d=0.08,afade=out:st=12.4:d=0.1[b];[0:a]atrim=27.5:32,asetpts=PTS-STARTPTS,atempo=1.75,apad,atrim=duration=2.5,afade=in:d=0.1,afade=out:st=2.4:d=0.1[c];[0:a]atrim=55:60,asetpts=PTS-STARTPTS,afade=in:d=0.15,afade=out:st=4.83:d=0.17[d];[0:a]atrim=65:71.1,asetpts=PTS-STARTPTS,atempo=1.5,apad,atrim=duration=4,afade=in:d=0.15,afade=out:st=3.94:d=0.06[e];[0:a]atrim=71:75,asetpts=PTS-STARTPTS,atempo=2,apad,atrim=duration=2,afade=in:d=0.06,afade=out:st=1.65:d=0.35[f];[a][b][c][d][e][f]concat=n=6:v=0:a=1,volume=-4.5dB[audio]" -map '[audio]' "$dst/sound.wav"
python3 -u film/render.py "$dst" 1080 portraitstream | ffmpeg -nostdin -loglevel error -y -f rawvideo -pix_fmt rgba -s 1080x1920 -framerate 60 -i pipe:0 -i "$dst/sound.wav" -vf 'scale=1080:1920:out_color_matrix=bt709:out_range=tv,format=yuv420p' -threads 5 -c:v libx264 -preset fast -crf 16 -g 120 -color_primaries bt709 -colorspace bt709 -color_trc bt709 -c:a aac -b:a 224k -movflags +faststart "$output"
