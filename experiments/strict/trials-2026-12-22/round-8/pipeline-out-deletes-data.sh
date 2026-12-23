#!/bin/bash
# A strict compile deletes whatever directory --out names, recursively, without a warning and without
# checking that it is a previous build output (Program.fs runCompile: `if Directory.Exists outDir && isStrict ctx
# then Directory.Delete(outDir, true)`). The only guard compares GetFullPath(outDir) with the working directory
# as a string, so `./`, `.//`, "$PWD/", `..` and any ancestor get through.
# Everything below happens inside throwaway directories under trials/d8/findings/out-deletes-data/w.
. /tmp/claude-0/s/439161133636/scratchpad/trials/d8/env.sh
B=findings/out-deletes-data/w
C="timeout 60 $T compile example.forma --registry $R --policy policy.json --out"
show() { echo "   left on disk under $1:"; (cd "$1" && find . | sort | sed 's/^/      /'); }
for round in 1 2; do echo "=========== round $round"
rm -rf "$D/$B"
echo "--- A. --out names a directory of unrelated files"
fresh $B/a >/dev/null; mkdir -p victim/sub; echo precious > victim/thesis.txt; echo x > victim/sub/photo.raw; echo y > victim/.hidden
$C victim 2>&1 | tail -2; echo "   exit=${PIPESTATUS[0]}"; show $D/$B/a/victim
echo "--- B. --out ./   (cwd holds sources, library, policy)"
fresh $B/b/copy1 >/dev/null; $C ./ 2>&1 | tail -2; echo "   exit=${PIPESTATUS[0]}"; show $D/$B/b
echo "--- C. --out \"\$PWD/\""
fresh $B/c/copy1 >/dev/null; $C "$PWD/" 2>&1 | tail -2; echo "   exit=${PIPESTATUS[0]}"; show $D/$B/c
echo "--- D. --out ..   (parent holds the work directory and two unrelated things)"
mkdir -p $D/$B/d/p/other; echo keep > $D/$B/d/p/other/notes.txt; echo keep > $D/$B/d/p/sibling.txt; fresh $B/d/p/copy1 >/dev/null
$C .. 2>&1 | tail -2; echo "   exit=${PIPESTATUS[0]}"; show $D/$B/d
echo "--- E. --out names the directory holding the pinned library and the policy"
fresh $B/e >/dev/null; mkdir cfg; mv library.forma policy.json cfg/
timeout 60 $T compile example.forma --registry $R --policy cfg/policy.json --out cfg 2>&1 | tail -2; echo "   exit=${PIPESTATUS[0]}"; show $D/$B/e
echo "--- F. --out names the directory holding the sources"
fresh $B/f >/dev/null; mkdir src; mv example.forma depth.svg lock.svg src/
timeout 60 $T compile src/example.forma --registry $R --policy policy.json --out src 2>&1 | tail -2; echo "   exit=${PIPESTATUS[0]}"; show $D/$B/f
echo "--- controls that ARE refused: --out . , --out ../copy1 , --out sub/.."
fresh $B/g/copy1 >/dev/null; mkdir sub; for o in . ../copy1 sub/..; do $C $o 2>&1 | tail -1; echo "   exit=${PIPESTATUS[0]}"; done; ls | tr '\n' ' '; echo
done
