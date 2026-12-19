#!/bin/sh
# Records the scripted walkthrough of a site folder into a 1080p video with a marks file.
# Usage: tools/record.sh <site-folder> <output-folder>
set -e
T="$(cd "$(dirname "$0")" && pwd)"; SITE="$(cd "$1" && pwd)"; mkdir -p "$2"; OUT="$(cd "$2" && pwd)/"
[ -d "$T/node_modules/playwright-core" ] || (cd "$T" && npm install --silent)
(cd "$T" && node record-walkthrough.mjs "$SITE" "$OUT") 2>&1 | grep -v ReadPixels
cd "$OUT"
python3 - <<'PY'
import json
d=json.load(open('frames.json')); fr=d['frames']
with open('list.txt','w') as f:
    for i,(n,t) in enumerate(fr):
        dur=(fr[i+1][1]-t) if i+1<len(fr) else 0.033
        f.write(f"file 'f/{n}'\nduration {dur:.4f}\n")
json.dump(d['marks'],open('marks.json','w'))
PY
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -vf fps=30 -c:v libx264 -crf 15 -g 10 -pix_fmt yuv420p walk.mp4
rm -rf f list.txt frames.json
