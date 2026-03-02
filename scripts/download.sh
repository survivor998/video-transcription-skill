#!/bin/bash
# Download YouTube video in 1080p
URL="${1:?Usage: $0 <url> [output]}"
OUTPUT="${2:-/tmp/video_1080p.mp4}"
yt-dlp -f "137+140" -o "$OUTPUT" "$URL"
echo "Downloaded: $OUTPUT"
