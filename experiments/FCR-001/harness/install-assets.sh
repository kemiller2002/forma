#!/usr/bin/env sh
# Installs the pinned presentation assets a fixture page loads. Assets are not
# committed; the fixture policy pins their SHA-256 digests.
# Usage: install-assets.sh <forma-dist> <echelon-theme-dist> <target-assets-dir>
set -eu
forma="$1"; theme="$2"; target="$3"
mkdir -p "$target/forma" "$target/theme"
cp "$forma/marketing/forma-marketing.css" "$target/forma/forma-marketing.css"
cp "$theme/echelon-marketing.css" "$theme/echelon-fonts.css" "$target/theme/"
cp -R "$theme/fonts" "$target/theme/fonts"
sha256sum "$target/forma/forma-marketing.css" "$target/theme/echelon-marketing.css" "$target/theme/echelon-fonts.css"
