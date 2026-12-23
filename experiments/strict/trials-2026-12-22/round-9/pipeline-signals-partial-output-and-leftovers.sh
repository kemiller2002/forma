#!/bin/bash
# UNSAFE. Program.fs 240-244: the SIGTERM/SIGINT/SIGHUP handler deletes the staging directory on its own
# thread and calls exit 130 while the main thread keeps running. On a build of 3,000 small pages over an
# existing good output (3,003 entries), a signal sent (sig.py, by time after the staging directory appears):
#   at once   : handler not yet registered (it is created AFTER the directory) -> process dies of the signal,
#               empty out.staging-* left behind;
#   20 ms     : exit 130, staging left behind half-full (main thread writes while the handler deletes);
#   100-200 ms, or when the staged manifest appears: exit 130, the PREVIOUS output half-deleted (often without
#               its manifest), no new output; sometimes a partial staging directory as well.
# Once the old manifest is gone the next compile refuses the directory (exit 2) until someone removes it by hand.
. /tmp/claude-0/s/439161133636/scratchpad/trials/d9/env.sh
W=findings/signals-partial-output-and-leftovers/w
if [ ! -d $D/$W/src ]; then fresh $W >/dev/null; mkdir src; for i in $(seq 1 3000); do cp example.forma src/p$i.forma; done; cp depth.svg lock.svg src/; fi
cd $D/$W
restore() { if [ "$(find out 2>/dev/null | wc -l)" != 3004 ]; then rm -rf ./out; T compile src/*.forma --registry $R --policy policy.json --out out >/dev/null 2>&1; fi; rm -rf ./out.staging-*; }
for round in 1 2; do echo "===== round $round"
for t in "SIGTERM staging" "SIGTERM 0.02" "SIGTERM 0.2" "SIGTERM manifest" "SIGINT 0.2" "SIGHUP 0.2" "SIGTERM 0.2 twice"; do restore; python3 -I $D/sig.py $t | cut -c1-190; done
if [ ! -f out/forma.build.json ]; then echo -n "next compile over what the last signal left: "; T compile src/*.forma --registry $R --policy policy.json --out out 2>&1 | tail -1; echo "   exit=${PIPESTATUS[0]}"; fi
done
