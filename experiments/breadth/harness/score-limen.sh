#!/usr/bin/env sh
# Scores a holdout round whose pages are all engine-driven, rendering every state with the real Limen kernel.
# Usage (from the Forma repository root):
#   experiments/breadth/harness/score-limen.sh <trials-dir> <published-tool-dir> <results-dir> <limen-dist-dir>
set -eu
trials="$1"; tool="$2"; results="$3"; limen="$4"
shared="$trials/.shared"
run="dotnet $tool/forma-presentation.dll"
for t in "$trials"/h*/; do
  id="$(basename "$t")"; out="$results/$id"; mkdir -p "$out"
  cp "$shared/$id.checks.log" "$out/checks.log" 2>/dev/null || : > "$out/checks.log"
  [ -f "$t/index.html" ] || { echo "$id: no index.html" > "$out/MISSING.txt"; continue; }
  cp "$t/index.html" "$out/index.html"; cp "$t/NOTES.md" "$out/NOTES.md" 2>/dev/null || echo "no NOTES.md" > "$out/NOTES.md"
  $run check "$t/index.html" --registry "$shared/registry.json" --policy "$shared/$id.policy.json" --asset-root "$t" \
    --registry-sha256 "$(sha256sum "$shared/registry.json" | cut -d' ' -f1)" --policy-sha256 "$(sha256sum "$shared/$id.policy.json" | cut -d' ' -f1)" --json > "$out/final-check.json" || true
  node experiments/breadth/harness/usage.mjs "$t/index.html" experiments/FCR-001/registry/presentation-registry.json > "$out/usage.json"
  node experiments/breadth/harness/limen-render.mjs "$t" "$limen" "$out" "$t"/states/*.json || echo "$id: limen render failed" > "$out/RENDER-FAILED.txt"
done
