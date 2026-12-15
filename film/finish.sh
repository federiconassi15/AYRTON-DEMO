#!/usr/bin/env bash
# Run from the repository root after rendering the picture.
set -euo pipefail
where="${1:-work}"
output="${2:-$where/FED-002-Engineering-The-Legend.mp4}"
node film/voice.mjs "$where/voice.f32"
python3 film/mix.py "$where"
ffmpeg -v error -nostdin -y -i "$where/picture.mp4" -i "$where/mix.wav" -map 0:v:0 -map 1:a:0 -c:v copy -af 'volume=-4.5dB' -c:a aac -b:a 256k -ar 48000 -movflags +faststart -metadata title="FED. 002 — Engineering the Legend" -metadata comment="Independent educational reconstruction. Simulated data and synthesized sound." "$output"
ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,r_frame_rate,pix_fmt,nb_frames,duration,sample_rate,channels "$output"
