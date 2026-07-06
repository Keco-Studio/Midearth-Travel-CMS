#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TRAVEL_ROOT="$(cd "$ROOT/../Midearth-Travel" && pwd)"

echo "Syncing public assets from Midearth-Travel..."
mkdir -p "$ROOT/public"
rsync -a --delete \
  --exclude 'fonts/' \
  "$TRAVEL_ROOT/public/" "$ROOT/public/"

echo "Syncing travel data snapshots..."
mkdir -p "$ROOT/src/data/travel-site"
for file in site.ts tours.ts categories.ts services.ts testimonials.ts; do
  cp "$TRAVEL_ROOT/src/data/$file" "$ROOT/src/data/travel-site/$file"
done

echo "Done. CMS public assets and travel-site data are up to date."
