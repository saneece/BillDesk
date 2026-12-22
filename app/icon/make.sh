#!/bin/sh
# Rebuilds icon.ico and logo.png from the two drawings. Run it only after changing a drawing; the results are kept in the repository.
# Needs rsvg-convert and ImageMagick. The small drawing is lined up to whole pixels, so it stays sharp in the taskbar and title bar.
set -eu
cd "$(dirname "$0")"; T=$(mktemp -d)
for z in 16 20 24 32; do rsvg-convert -w $z -h $z logo-small.svg -o "$T/$z.png"; done
for z in 40 48 64 96 128 256; do rsvg-convert -w $z -h $z logo.svg -o "$T/$z.png"; done
convert "$T/16.png" "$T/20.png" "$T/24.png" "$T/32.png" "$T/40.png" "$T/48.png" "$T/64.png" "$T/96.png" "$T/128.png" "$T/256.png" icon.ico
rsvg-convert -w 256 -h 256 logo.svg -o logo.png; rm -rf "$T"
