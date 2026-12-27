#!/bin/bash
# encode.sh <work dir> <out.mp4>: two-pass loudness to -16 LUFS / -1.5 dBTP, H.264 + AAC, soft subtitles
W=$1; H="$(cd "$(dirname "$0")/.." && pwd)"
J=$(ffmpeg -hide_banner -i $W/mix.wav -af loudnorm=I=-16:TP=-1.5:LRA=14:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -stats_period 30 -y -framerate 24 -i $W/fr/%05d.jpg -i $W/mix.wav -i "$H/the-boats.en.srt" -map 0:v -map 1:a -map 2:s \
 -af "loudnorm=I=-16:TP=-1.5:LRA=14:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
 -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset ${PRESET:-medium} -crf ${CRF:-19} -maxrate 14M -bufsize 28M \
 -c:a aac -b:a 256k -c:s mov_text -metadata:s:s:0 language=eng -metadata title="The Boats" -movflags +faststart -shortest "$2"
