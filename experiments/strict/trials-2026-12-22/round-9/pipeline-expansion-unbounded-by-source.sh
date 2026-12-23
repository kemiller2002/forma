#!/bin/bash
# MEMORY / TIME. The 100,000-element bound is on the library alone (Program.fs loadLibraries); nothing bounds
# what a SOURCE makes of a legal library, and the 32 MB input bound is far above what the compiler can chew.
# (a) a composition that places its slot 30 times (3.3 KB library, passes the bound), nested by a 175-byte
#     source: 30^d paragraphs. d=4: ~25 s, ~1.2 GB. d=5: OutOfMemory under a 4 GB address limit.
# (b) a legal 99,999-element composition invoked 100 times by a 1.2 KB source: not finished in 60 s, ~2 GB.
# (c) plain sources with the stock library: 2 MB of <p>x</p> takes ~14 s and ~700 MB; 8 MB does not finish
#     in 60 s (~1.8 GB); a 30 MB title="..." value ends in OutOfMemory (exit 2).
# (d) the library check itself is quadratic in the number of compositions: 20,000 one-paragraph compositions
#     (1.5 MB, far under 32 MB) take ~53 s before anything is compiled.
# One process at a time; each under `ulimit -v 4000000` and `timeout 60` (mt.py).
. /tmp/claude-0/s/439161133636/scratchpad/trials/d9/env.sh
M="python3 -I $D/mt.py"
for round in 1 2; do echo "===== round $round"
fresh findings/expansion-unbounded-by-source/w >/dev/null; cp policy.json policy.stock.json
python3 -I $D/mkrep.py 30
for d in 3 4 5; do python3 -I -c "
import sys;d=int(sys.argv[1])
print('<editorial-narrative lang=\"en\" title=\"T\"><narrative-section heading=\"H\"><p>a</p></narrative-section>'+'<rep>'*d+'<p>x</p>'+'</rep>'*d+'</editorial-narrative>')" $d > s.forma
echo "## (a) slot placed 30 times, nested $d deep; source $(wc -c < s.forma) bytes"; $M compile s.forma --registry $R --policy policy.json --out o1; done
cp policy.stock.json policy.json; python3 -I $D/mklib2.py big 99999
python3 -I -c "print('<editorial-narrative lang=\"en\" title=\"T\"><narrative-section heading=\"H\"><p>a</p>'+'<big></big>'*100+'</narrative-section></editorial-narrative>')" > s.forma
echo "## (b) 99,999-element composition x100; source $(wc -c < s.forma) bytes"; $M compile s.forma --registry $R --policy policy.json --out o1
cp policy.stock.json policy.json
python3 -I - <<'PY'
h='<editorial-narrative lang="en" title="T"><narrative-section heading="H">'; t='</narrative-section></editorial-narrative>'
open('p2.forma','w').write(h+'<p>x</p>'*250000+t); open('p8.forma','w').write(h+'<p>x</p>'*1000000+t)
open('title30.forma','w').write('<editorial-narrative lang="en" title="'+'a'*30000000+'"><narrative-section heading="H"><p>x</p></narrative-section></editorial-narrative>')
PY
for f in p2 p8 title30; do echo "## (c) stock library, $f.forma, $(wc -c < $f.forma) bytes"; $M compile $f.forma --registry $R --policy policy.json --out o_$f; done
rm -f p2.forma p8.forma title30.forma; rm -rf o_p2
python3 -I - <<'PY'
import json,hashlib
s=open('library.forma').read()+''.join(f'<composition name="k{i}" version="1.0.0" params=""><p>k</p></composition>\n' for i in range(20000))
open('lib.forma','w').write(s); p=json.load(open('policy.json')); p['libraries']=[{'href':'lib.forma','sha256':hashlib.sha256(s.encode()).hexdigest()}]; json.dump(p,open('policy.json','w'),indent=1)
PY
echo "## (d) library of 20,000 one-paragraph compositions, $(wc -c < lib.forma) bytes; stock example.forma"; $M compile example.forma --registry $R --policy policy.json --out o1
echo "left on disk: $(ls -A | tr '\n' ' ')"
done
