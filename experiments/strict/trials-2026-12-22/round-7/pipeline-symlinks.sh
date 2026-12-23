#!/bin/sh
# Output entries replaced by symbolic links to files/directories outside the output: verify exits 0.
. /tmp/claude-0/s/439161133636/scratchpad/trials/y/env.sh
fresh findings/symlinks/work >/dev/null; comp example.forma 2>&1 | tail -1
mkdir elsewhere emptydir
mv out/example.html elsewhere/; ln -s ../elsewhere/example.html out/example.html
rm out/lock.svg; ln -s ../lock.svg out/lock.svg
mv out/forma.build.json elsewhere/; ln -s ../elsewhere/forma.build.json out/forma.build.json
ln -s ../emptydir out/extra
ls -la out; ver 2>&1 | tail -1
# after verification, without touching out/: the link targets change
echo "changed after verify" >> elsewhere/example.html; echo "not from the build" > emptydir/note.txt
echo "after verify, out/ now serves:"; tail -1 out/example.html; ls out/extra
ver 2>&1 | tail -1
