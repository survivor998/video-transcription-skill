#!/bin/bash
# Extract frames from video
VIDEO="${1:?Usage: $0 <video> <output> [start] [duration]}"
OUTPUT="${2:-/tmp/frames}"
START="${3:-0}"
DURATION="${4:-10}"
mkdir -p "$OUTPUT"
ffmpeg -y -ss "$START" -i "$VIDEO" -t "$DURATION" -vf "fps=10" "$OUTPUT/frame_%04d.png"
echo "Extracted $(ls $OUTPUT/*.png | wc -l) frames"
