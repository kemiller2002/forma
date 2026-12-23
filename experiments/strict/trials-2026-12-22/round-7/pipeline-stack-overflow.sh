#!/bin/sh
# A 41 KB source with 10,000 unclosed <em> in one paragraph: compile aborts with "Stack overflow." and a stack trace, exit 134.
. /tmp/claude-0/s/439161133636/scratchpad/trials/y/env.sh
fresh findings/stack-overflow/work >/dev/null; cp ../nested10000.forma .
timeout 120 $T compile nested10000.forma --registry $R --policy policy.json --out out > log 2>&1; echo "compile exit=$?"; head -3 log | cut -c1-120; echo "stack lines: $(grep -c '   at ' log)"; ls -d out 2>&1
