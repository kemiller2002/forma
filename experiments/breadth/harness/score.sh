#!/usr/bin/env sh
# Scores one holdout round after the agents have finished.
# Usage (from the Forma repository root):
#   experiments/breadth/harness/score.sh <trials-dir> <published-tool-dir> <results-dir>
set -eu
trials="$1"; tool="$2"; results="$3"
shared="$trials/.shared"; h=experiments/FCR-001/harness
run="dotnet $tool/forma-presentation.dll"
for t in "$trials"/h*/; do
  id="$(basename "$t")"; out="$results/$id"; mkdir -p "$out"
  [ -f "$t/index.html" ] || { echo "$id: no index.html" > "$out/MISSING.txt"; continue; }
  cp "$t/index.html" "$out/index.html"; cp "$t/NOTES.md" "$out/NOTES.md" 2>/dev/null || echo "no NOTES.md" > "$out/NOTES.md"
  cp "$shared/$id.checks.log" "$out/checks.log"
  $run check "$t/index.html" --registry "$shared/registry.json" --policy "$shared/$id.policy.json" --asset-root "$t" \
    --registry-sha256 "$(sha256sum "$shared/registry.json" | cut -d' ' -f1)" --policy-sha256 "$(sha256sum "$shared/$id.policy.json" | cut -d' ' -f1)" --json > "$out/final-check.json" || true
  node experiments/breadth/harness/usage.mjs "$t/index.html" experiments/FCR-001/registry/presentation-registry.json > "$out/usage.json"
  if [ -d "$t/states" ]; then
    targets=""
    for s in "$t"/states/*.json; do
      node "$h/modes.mjs" "$t/index.html" "$out" "$(basename "$s" .json)" "$s" > /dev/null
      targets="$targets $t/index.html@$s"
    done
  else
    node "$h/modes.mjs" "$t/index.html" "$out" page > /dev/null
    targets="$t/index.html"
  fi
  node "$h/axe.mjs" $targets > "$out/axe.json"
done
