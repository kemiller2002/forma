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

for dir in "$hold"/h*/; do
  id="$(basename "$dir")"; t="$trials/$id"
  mkdir -p "$t/assets/forma" "$t/assets/theme" "$t/docs"
  cp "$root/dist/marketing/forma-all.css" "$t/assets/forma/forma-all.css"
  cp "$theme/echelon.css" "$theme/echelon-fonts.css" "$theme/echelon-app.css" "$t/assets/theme/"
  cp -R "$theme/fonts" "$t/assets/theme/"
  cp -R "$root/patterns" "$t/patterns"
  cp "$root/docs/AGENT-USAGE.md" "$root/docs/CONSUMING-FORMA.md" "$root/docs/MARKETING-SITES.md" "$root/docs/COMPONENT-INVENTORY.md" "$t/docs/"
  if [ -d "$dir/assets" ]; then mkdir -p "$t/assets/$media"; cp "$dir"/assets/* "$t/assets/$media/"; fi
  contract=""
  if [ -f "$dir/view.json" ]; then
    cp "$dir/view.json" "$t/view.json"; cp -R "$dir/states" "$t/states"
    cp "$limen/docs/11-api-reference.md" "$t/docs/LIMEN-API.md"
    cat "$dir/BRIEF.md" "$hold/LIMEN.md" "$hold/COMMON.md" > "$t/BRIEF.md"
    cp "$dir/view.json" "$shared/$id.view.json"; contract=", \"viewContract\": \"$id.view.json\""
  else
    cat "$dir/BRIEF.md" "$hold/COMMON.md" > "$t/BRIEF.md"
  fi
  cat > "$shared/$id.policy.json" <<POLICY
{ "schema": "forma.presentation-policy/1",
  "registry": { "forma": "1.6.0", "sha256": "$(sha256sum "$shared/registry.json" | cut -d' ' -f1)" },
  "stylesheets": [
    { "href": "assets/forma/forma-all.css", "sha256": "$(sha256sum "$t/assets/forma/forma-all.css" | cut -d' ' -f1)" },
    { "href": "assets/theme/echelon.css", "sha256": "$(sha256sum "$t/assets/theme/echelon.css" | cut -d' ' -f1)" },
    { "href": "assets/theme/echelon-fonts.css", "sha256": "$(sha256sum "$t/assets/theme/echelon-fonts.css" | cut -d' ' -f1)" },
    { "href": "assets/theme/echelon-app.css", "sha256": "$(sha256sum "$t/assets/theme/echelon-app.css" | cut -d' ' -f1)" } ],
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
  printf '#!/bin/sh\n# Lists Forma component names containing a term. Usage: ./forma-find table\nexec %s find "$1" --registry %s\n' "$run" "$shared/registry.json" > "$t/forma-find"
  chmod +x "$t/forma-check" "$t/forma-describe" "$t/forma-find"
done
ls "$trials"
