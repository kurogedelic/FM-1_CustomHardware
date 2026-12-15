#!/usr/bin/env bash
# Build wiki pages from docs/ and wiki/ into the directory given as $1.
# Usage: scripts/sync-wiki.sh <wiki-checkout-dir>
set -euo pipefail

OUT="${1:?usage: sync-wiki.sh <wiki-checkout-dir>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REPO_URL="https://github.com/kurogedelic/FM-1_CustomHardware/blob/main"

fix_links() {
  sed -e 's#(\./right-to-repair.md)#(Right-to-Repair)#g' \
      -e 's#(\./hardware-spec.md)#(Hardware-Spec)#g' \
      -e 's#(\./parts.md)#(Parts)#g' \
      -e 's#(\./sources.md)#(Sources)#g' \
      -e "s#(\.\./NOTICE.md)#($REPO_URL/NOTICE.md)#g" \
      -e "s#(\.\./cad/fm1_body.scad)#($REPO_URL/cad/fm1_body.scad)#g" \
      -e "s#(\.\./src/lib/fm1-spec.ts)#($REPO_URL/src/lib/fm1-spec.ts)#g" \
      "$1"
}

fix_links "$ROOT/docs/hardware-spec.md"   > "$OUT/Hardware-Spec.md"
fix_links "$ROOT/docs/parts.md"           > "$OUT/Parts.md"
fix_links "$ROOT/docs/sources.md"         > "$OUT/Sources.md"
fix_links "$ROOT/docs/right-to-repair.md" > "$OUT/Right-to-Repair.md"
cp "$ROOT/wiki/Home.md"      "$OUT/Home.md"
cp "$ROOT/wiki/_Sidebar.md"  "$OUT/_Sidebar.md"
