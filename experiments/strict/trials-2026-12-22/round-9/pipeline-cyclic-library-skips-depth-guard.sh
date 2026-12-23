#!/bin/bash
# CRASH. Program.fs loadLibraries: `if not cyclic && (... || sizes <> settled) then failwith ...`.
# When ANY composition in the library includes itself, `cyclic` is true and the sixteen-deep guard is skipped
# for the whole library. A pinned library with a chain c0 > c1 > ... > c2999 plus a self-including <z> that no
# source ever invokes is accepted, and a 120-byte source that invokes <c0> overflows the stack: exit 134
# (SIGABRT), about 26,000 lines of stack trace. Control: the same chain 18 long without <z> is refused, exit 2.
. /tmp/claude-0/s/439161133636/scratchpad/trials/d9/env.sh
for round in 1 2; do echo "===== round $round"
fresh findings/cyclic-library-skips-depth-guard/w >/dev/null
echo '<editorial-narrative lang="en" title="T"><narrative-section heading="H"><p>a</p><c0></c0></narrative-section></editorial-narrative>' > s.forma
echo "## chain of 18, no cycle (control)"; python3 -I $D/mklib2.py chain 18; python3 -I $D/mt.py compile s.forma --registry $R --policy policy.json --out o1
echo "## chain of 3000 plus self-including z"; python3 -I $D/mklib2.py chain 3000 z; python3 -I $D/mt.py compile s.forma --registry $R --policy policy.json --out o1
echo "   left on disk: $(ls -A | tr '\n' ' ')"
done
