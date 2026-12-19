#!/bin/sh
# Makes a copy of the site that says "chips" instead of "crisps" (US wording), for recordings only.
# Usage: tools/make-chips-copy.sh <target-folder>
set -e
SRC="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$1"
rm -rf "$OUT"; mkdir -p "$OUT"
cp "$SRC"/index.html "$SRC"/app.js "$SRC"/scene.js "$SRC"/data.js "$SRC"/styles.css "$SRC"/models.js "$OUT"/
for f in index.html app.js scene.js data.js styles.css; do
  sed -i '' 's/CRISPS/CHIPS/g; s/Crisps/Chips/g; s/crisps/chips/g; s/Crisp/Chip/g; s/crisp/chip/g; s/CRISP/CHIP/g; s/favourite/favorite/g; s/flavour/flavor/g; s/Flavour/Flavor/g' "$OUT/$f"
done
