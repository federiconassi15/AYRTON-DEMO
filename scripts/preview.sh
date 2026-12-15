#!/usr/bin/env bash
# Compact 18-second GitHub sample from the graded master.
set -euo pipefail
mkdir -p docs/media
ffmpeg -v error -y -i "$1" -filter_complex "[0:v]trim=start=2.6:end=6.5,setpts=PTS-STARTPTS[a];[0:v]trim=start=9.5:end=12,setpts=PTS-STARTPTS[b];[0:v]trim=start=14:end=21.6,setpts=PTS-STARTPTS[c];[0:v]trim=start=56:end=60,setpts=PTS-STARTPTS[d];[a][b][c][d]concat=n=4:v=1:a=0,scale=640:360:flags=lanczos,fps=24,fade=out:st=17.6:d=0.4[v];[0:a]atrim=start=2.6:end=6.5,asetpts=PTS-STARTPTS,afade=out:st=3.8:d=0.1[e];[0:a]atrim=start=9.5:end=12,asetpts=PTS-STARTPTS,afade=in:d=0.1,afade=out:st=2.4:d=0.1[f];[0:a]atrim=start=14:end=21.6,asetpts=PTS-STARTPTS,afade=in:d=0.1,afade=out:st=7.5:d=0.1[g];[0:a]atrim=start=56:end=60,asetpts=PTS-STARTPTS,afade=in:d=0.1,afade=out:st=3.6:d=0.4[h];[e][f][g][h]concat=n=4:v=0:a=1[aud]" -map '[v]' -map '[aud]' -threads 3 -c:v libx264 -preset fast -crf 28 -pix_fmt yuv420p -c:a aac -b:a 72k -movflags +faststart docs/media/preview.mp4
