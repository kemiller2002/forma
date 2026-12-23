#!/usr/bin/env sh
# Regenerates everything derived for FCR-001 after Forma's CSS or patterns change:
# the presentation registry, the fixture assets, the policy pins and the compiled fixtures.
# Usage (from the Forma repository root, after `npm run build`):
#   experiments/FCR-001/harness/rebuild.sh <echelon-theme-dist>
# The Echelon theme is a separate package and is not committed here.
set -eu
theme="$1"
exp=experiments/FCR-001
work="$(mktemp -d)"
tool="dotnet run --project tools/Presentation -c Release --"

node tools/presentation-registry/hooks.mjs "$work/hooks.json"
$tool registry --hooks "$work/hooks.json" --patterns patterns --patterns patterns/variants --patterns examples/marketing-site --layouts contracts/layouts --out "$exp/registry/presentation-registry.json"

for dir in canonical out; do
  sh "$exp/harness/install-assets.sh" dist "$theme" "$exp/fixtures/f1/$dir/assets" >/dev/null
  mkdir -p "$exp/fixtures/f2/$dir/assets/forma" "$exp/fixtures/f2/$dir/assets/theme"
  cp dist/marketing/forma-all.css "$exp/fixtures/f2/$dir/assets/forma/forma-all.css"
  cp "$theme/echelon.css" "$theme/echelon-fonts.css" "$theme/echelon-app.css" "$exp/fixtures/f2/$dir/assets/theme/"
  cp -R "$theme/fonts" "$exp/fixtures/f2/$dir/assets/theme/"
done

pilot=experiments/FCR-002
mkdir -p "$pilot/out/assets/forma" "$pilot/out/assets/theme"
cp dist/marketing/forma-all.css "$pilot/out/assets/forma/forma-all.css"
cp "$theme/echelon.css" "$theme/echelon-fonts.css" "$theme/echelon-app.css" "$pilot/out/assets/theme/"
cp -R "$theme/fonts" "$pilot/out/assets/theme/"

node "$exp/harness/repin.mjs" "$exp/registry/presentation-registry.json" "$exp/fixtures/f1" "$exp/fixtures/f2" "$pilot"

$tool compile "$exp/fixtures/f1/source/index.forma" --lib "$exp/compositions/marketing.forma" --registry "$exp/registry/presentation-registry.json" --policy "$exp/fixtures/f1/policy.json" --out "$exp/fixtures/f1/out"
$tool compile "$exp/fixtures/f2/source/index.forma" --lib "$exp/compositions/application.forma" --registry "$exp/registry/presentation-registry.json" --policy "$exp/fixtures/f2/policy.json" --out "$exp/fixtures/f2/out"
cp "$exp/fixtures/f1/policy.json" "$exp/fixtures/route/policy.json"
$tool compile "$exp/fixtures/route/source/index.forma" --lib "$exp/compositions/marketing.forma" --registry "$exp/registry/presentation-registry.json" --policy "$exp/fixtures/route/policy.json" --out "$exp/fixtures/route/out"
$tool check "$exp/fixtures/f1/canonical/index.html" --registry "$exp/registry/presentation-registry.json" --policy "$exp/fixtures/f1/policy.json"
$tool check "$exp/fixtures/f2/canonical/index.html" --registry "$exp/registry/presentation-registry.json" --policy "$exp/fixtures/f2/policy.json"
$tool compile "$pilot/source/index.forma" --lib "$exp/compositions/application.forma" --registry "$exp/registry/presentation-registry.json" --policy "$pilot/policy.json" --out "$pilot/out"
node experiments/strict/editorial/repin.mjs
node experiments/strict/form/repin.mjs
