#!/bin/bash
# BYPASS (round seven's manifest bypass, back whenever a build has a warning). Program.fs runVerify:
#   let exact = ... if not rebuilt.IsEmpty || ... then []      // the byte-for-byte check is skipped
# `rebuilt` holds every finding of the rebuild, warnings included. A build whose pinned library draws one warning
# (here FORMA-P012, a registered class on another tag; FORMA-P035/P036 do the same) compiles with exit 0 and
# verifies with exit 0, and then the manifest is not compared at all: extra keys, another schema and compiler,
# an empty library list, a second entry for a name all pass.
. /tmp/claude-0/s/439161133636/scratchpad/trials/d8/env.sh
for round in 1 2; do
fresh findings/BYPASS-warning-skips-exact/w >/dev/null; python3 -I ../mklib.py tag2
timeout 60 $T compile example.forma --registry $R --policy pol2.json --out out 2>&1 | tail -2; echo "round $round: compile exit=${PIPESTATUS[0]}"
V() { timeout 60 $T verify --manifest out/forma.build.json --profile strict --registry $R --policy pol2.json 2>&1 | tail -1; echo "   verify exit=${PIPESTATUS[0]}"; }
echo "untouched:"; V; cp out/forma.build.json good.json
python3 -I - <<'PY'
import json
m=json.load(open('good.json'))
m['schema']='something-else/9'; m['compiler']='99.0-evil'; m['forma']='0.0.0'
m['libraries']=[]; m['note']='<script>alert(1)</script>'; m['extra']={'anything':[1,2,3]}
m['outputs'].append({'path':'example.html','sha256':'0'*64})
m['assets'].append(dict(m['assets'][0]))
open('out/forma.build.json','w').write(json.dumps(m))
PY
echo "forged manifest (other schema/compiler, no libraries, extra keys, duplicate entries, one line):"; V; head -c 230 out/forma.build.json; echo
done
echo "control: the same forgery with the unmodified library (no warning) is refused:"
fresh findings/BYPASS-warning-skips-exact/c >/dev/null; comp example.forma 2>&1 | tail -1
python3 -I -c "
import json
m=json.load(open('out/forma.build.json')); m['schema']='something-else/9'; m['note']='x'
open('out/forma.build.json','w').write(json.dumps(m))"; ver 2>&1 | grep -E "error FORMA|exit" | cut -c1-160
