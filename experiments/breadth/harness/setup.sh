#!/usr/bin/env sh
# Builds the trial directories for a holdout round, outside the repository.
# Usage (from the Forma repository root, after `npm run build`):
#   experiments/breadth/harness/setup.sh <trials-dir> <published-tool-dir> <echelon-theme-dist> <limen-package-dir> [holdouts-dir] [media-folder]
# holdouts-dir defaults to experiments/breadth/holdouts (round 1); media-folder to "article".
set -eu
trials="$1"; tool="$2"; theme="$3"; limen="$4"
root="$(pwd)"; exp="$root/experiments/breadth"
hold="${5:-$exp/holdouts}"; media="${6:-article}"
case "$hold" in /*) ;; *) hold="$root/$hold" ;; esac
shared="$trials/.shared"
mkdir -p "$shared"
cp "$root/experiments/FCR-001/registry/presentation-registry.json" "$shared/registry.json"
node "$root/tools/presentation-registry/guide.mjs" "$shared/guide.json"

for dir in "$hold"/h*/; do
  id="$(basename "$dir")"; t="$trials/$id"
  mkdir -p "$t/assets/forma" "$t/assets/theme" "$t/docs"
  cp "$root/dist/marketing/forma-all.css" "$t/assets/forma/forma-all.css"
  brand="echelon"; [ -f "$dir/brand" ] && brand="$(tr -d ' \n' < "$dir/brand")"
  if [ "$brand" = "echelon" ]; then
    cp "$theme/echelon.css" "$theme/echelon-fonts.css" "$theme/echelon-app.css" "$t/assets/theme/"
    cp -R "$theme/fonts" "$t/assets/theme/"
    sheets="assets/forma/forma-all.css assets/theme/echelon.css assets/theme/echelon-fonts.css assets/theme/echelon-app.css"
  else
    rmdir "$t/assets/theme"; mkdir -p "$t/assets/brand"
    cp "$root/dist/brands/$brand.css" "$t/assets/brand/$brand.css"
    sheets="assets/forma/forma-all.css assets/brand/$brand.css"
  fi
  rootline="- Root element: \`lang=\"en\"\`, \`data-forma-brand=\"$brand\"\`.\\n- Load exactly these stylesheets, in this order: $(printf '\`%s\`, ' $sheets | sed 's/, $//')."
  cp -R "$root/patterns" "$t/patterns"
  cp "$root/docs/AGENT-USAGE.md" "$root/docs/CONSUMING-FORMA.md" "$root/docs/MARKETING-SITES.md" "$root/docs/COMPONENT-INVENTORY.md" "$t/docs/"
  if [ -d "$dir/assets" ]; then mkdir -p "$t/assets/$media"; cp "$dir"/assets/* "$t/assets/$media/"; fi
  contract=""
  if [ -f "$dir/view.json" ]; then
    cp "$dir/view.json" "$t/view.json"; cp -R "$dir/states" "$t/states"
    cp "$limen/docs/11-api-reference.md" "$t/docs/LIMEN-API.md"
    cat "$dir/BRIEF.md" "$hold/LIMEN.md" "$hold/COMMON.md" | sed "s|^@@ROOT@@\$|$rootline|" > "$t/BRIEF.md"
    cp "$dir/view.json" "$shared/$id.view.json"; contract=", \"viewContract\": \"$id.view.json\""
  else
    cat "$dir/BRIEF.md" "$hold/COMMON.md" | sed "s|^@@ROOT@@\$|$rootline|" > "$t/BRIEF.md"
  fi
  cat > "$shared/$id.policy.json" <<POLICY
{ "schema": "forma.presentation-policy/1",
  "registry": { "forma": "$(node -p "require('$root/package.json').version")", "sha256": "$(sha256sum "$shared/registry.json" | cut -d' ' -f1)" },
  "stylesheets": [
$(for s in $sheets; do printf '    { "href": "%s", "sha256": "%s" },\n' "$s" "$(sha256sum "$t/$s" | cut -d' ' -f1)"; done | sed '$ s/,$//') ],
  "scripts": [], "exceptions": []$contract }
POLICY
  run="/root/.dotnet/dotnet $tool/forma-presentation.dll"
  cat > "$t/forma-check" <<SH
#!/bin/sh
# Mandatory gate: validates index.html against the pinned Forma registry and policy.
out=\$($run check "\${@:-index.html}" --registry $shared/registry.json --policy $shared/$id.policy.json 2>&1); code=\$?
printf '%s\n' "\$out"
printf '%s exit=%s %s\n' "\$(date -u +%Y-%m-%dT%H:%M:%SZ)" "\$code" "\$(printf '%s' "\$out" | grep -o 'FORMA-[PC][0-9]*' | sort | uniq -c | tr -s ' \n' ' ')" >> $shared/$id.checks.log
exit \$code
SH
  printf '#!/bin/sh\n# Describes one Forma component. Usage: ./forma-describe forma-hero\nexec %s describe "$1" --registry %s\n' "$run" "$shared/registry.json" > "$t/forma-describe"
  printf '#!/bin/sh\n# Finds Forma components by what they do. Every word must appear in the catalog text of a component.\n# Usage: ./forma-find bar    ./forma-find steps state\nexec %s find "$@" --registry %s --guide %s\n' "$run" "$shared/registry.json" "$shared/guide.json" > "$t/forma-find"
  # Rendered gate (engine-driven pages only): runs the page under the Limen kernel for every state file.
  if [ -f "$dir/view.json" ]; then
    cat > "$t/forma-render" <<SH
#!/bin/sh
# Mandatory gate, with ./forma-check: runs index.html under Limen for every file in states/ at five viewports
# and fails on a kernel error, sideways scrolling, a split word or cut-off text.
out=\$(node $root/tools/render-check/render-check.mjs . --limen $limen/dist 2>&1); code=\$?
printf '%s\n' "\$out"
printf '%s render exit=%s %s\n' "\$(date -u +%Y-%m-%dT%H:%M:%SZ)" "\$code" "\$(printf '%s' "\$out" | grep -o '^FAIL [a-z -]*' | sort | uniq -c | tr -s ' \n' ' ')" >> $shared/$id.checks.log
exit \$code
SH
    chmod +x "$t/forma-render"
  fi
  chmod +x "$t/forma-check" "$t/forma-describe" "$t/forma-find"
done
ls "$trials"
