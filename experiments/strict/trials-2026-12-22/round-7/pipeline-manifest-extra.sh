#!/bin/sh
# The manifest itself is not held to what the compiler writes: extra keys, wrong schema/compiler/forma, a false
# libraries list, duplicate output/asset entries with a wrong digest, null entries, 60 MB of extra data: verify exits 0.
. /tmp/claude-0/s/439161133636/scratchpad/trials/y/forge.sh
forge ../findings/manifest-extra/w1 '' 'm["anything"]="arbitrary data "*70000'
forge ../findings/manifest-extra/w2 '' 'm["compiler"]="9.9.9"; m["forma"]="1.0.0"; m["schema"]="x"'
forge ../findings/manifest-extra/w3 '' 'm["libraries"]=[{"path":"example.forma","sha256":h("example.forma")}]'
forge ../findings/manifest-extra/w4 '' 'm["outputs"].append(dict(m["outputs"][0],sha256="0"*64)); m["assets"].append(dict(m["assets"][0],sha256="0"*64)); m["sources"].append(None)'
forge ../findings/manifest-extra/w5 '' 'm["x"]="a"*60000000'
ls -la $Y/findings/manifest-extra/w5/out
