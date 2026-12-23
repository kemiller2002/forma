#!/bin/bash
# verify --profile strict exits 0 on an output directory that holds directories the build never wrote.
# Program.fs runVerify: `unaccounted` and `foreign` list files only (Directory.GetFiles); `links` walks
# Files.entries but keeps only links. Nothing looks at a directory that is not a link.
. /tmp/claude-0/s/439161133636/scratchpad/trials/d8/env.sh
for round in 1 2; do
fresh findings/empty-directories/w >/dev/null; comp example.forma 2>&1 | tail -1
mkdir -p out/extra out/evil.html out/index.php out/.git/hooks out/cgi-bin out/a/b/c/d "out/forma.build.json.d" out/lock.svg.d
for i in $(seq 1 2000); do mkdir out/d$i; done
ver 2>&1 | tail -2
echo "round $round: entries under out that the build did not write: $(find out -mindepth 1 -type d | wc -l) directories, e.g.:"; find out -mindepth 1 -type d | sort | head -8
done
