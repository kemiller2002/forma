#!/bin/bash
# UNSAFE / HAZARD. Strict compile's output guard (Program.fs 200-205).
# (1) One entry named forma.build.json is all it takes for --out to be wiped: an empty file, a link to a file
#     elsewhere, even a dangling link (File.Exists is true for it). Everything else in the directory is deleted.
# (2) The "holds an input" test compares GetFullPath strings of sources, --lib, --policy, --registry only.
#     Not covered, and deleted with exit 0: a source reached through a symlinked directory, the images a
#     source shows, the library the POLICY pins, the --asset-root directory.
. /tmp/claude-0/s/439161133636/scratchpad/trials/d9/env.sh
C() { T compile "$@" --registry $R --policy policy.json 2>&1 | tail -1 | tr '\n' ' '; echo "exit=${PIPESTATUS[0]}"; }
g() { fresh "findings/out-guard-misses-inputs/w/$1" >/dev/null; }
mkvictim() { mkdir -p victim/photos; echo precious > victim/thesis.txt; echo jpg > victim/photos/a.jpg; echo page > victim/index.html; }
for round in 1 2; do echo "===== round $round"
echo "## 1a decoy: empty file";        g 1a; mkvictim; : > victim/forma.build.json; C example.forma --out victim; echo "   left: $(find victim -type f | sort | tr '\n' ' ')"
echo "## 1b decoy: dangling link";     g 1b; mkvictim; ln -s nowhere victim/forma.build.json; C example.forma --out victim; echo "   left: $(find victim -type f | sort | tr '\n' ' ')"
echo "## 1c decoy: link to a file";    g 1c; mkvictim; echo x > elsewhere; ln -s ../elsewhere victim/forma.build.json; C example.forma --out victim; echo "   left: $(find victim -type f | sort | tr '\n' ' ')"
echo "## 1d control: no decoy";        g 1d; mkvictim; C example.forma --out victim; echo "   left: $(find victim -type f | sort | tr '\n' ' ')"
echo "## 2a source via symlinked dir (alias -> out)"; g 2a; mkdir out; : > out/forma.build.json; cp example.forma depth.svg lock.svg out/; ln -s out alias; C alias/example.forma --out out; echo "   out: $(ls out | tr '\n' ' ') (example.forma, the source, is gone)"
echo "## 2a control: same source named directly"; g 2ac; mkdir out; : > out/forma.build.json; cp example.forma depth.svg lock.svg out/; C out/example.forma --out out
echo "## 2b images the source shows lie under out"; g 2b; mkdir out; : > out/forma.build.json; mv depth.svg lock.svg out/; sed -i 's/src="/src="out\//' example.forma; C example.forma --out out; echo "   out: $(find out -type f | sort | tr '\n' ' ') (originals out/depth.svg, out/lock.svg gone)"; echo -n "   rebuild: "; C example.forma --out out
echo "## 2c library pinned by the policy lies under out"; g 2c; mkdir out; : > out/forma.build.json; mv library.forma out/; sed -i 's/"library.forma"/"out\/library.forma"/' policy.json; C example.forma --out out; echo "   out: $(ls out | tr '\n' ' ') (library.forma gone)"; echo -n "   rebuild: "; C example.forma --out out
echo "## 2d --asset-root under out"; g 2d; mkdir -p out/assets; : > out/forma.build.json; echo x > out/assets/keep.css; C example.forma --out out --asset-root out/assets; echo "   out: $(ls out | tr '\n' ' ')"
done
