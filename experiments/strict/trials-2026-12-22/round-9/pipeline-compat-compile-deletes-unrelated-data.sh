#!/bin/bash
# UNSAFE. Under the compatibility profile (policy without "profile") compile has no output guard at all
# (Program.fs line 200 applies only `when isStrict ctx`). Into an existing directory of unrelated data it
# deletes every top-level *.html, deletes any directory or file named like something the build writes
# (here the user's img/ with img/mine.png, depth.svg, forma.build.json) and exits 0.
. /tmp/claude-0/s/439161133636/scratchpad/trials/d9/env.sh
for round in 1 2; do
fresh findings/compat-compile-deletes-unrelated-data/w >/dev/null
python3 -I -c "
import json;p=json.load(open('policy.json'));del p['profile'];del p['libraries'];json.dump(p,open('policy.json','w'))"
mkdir img; cp depth.svg img/depth.svg; sed -i 's/src="lock.svg"/src="img\/depth.svg"/' example.forma
mkdir -p victim/photos victim/img; echo precious > victim/thesis.txt; echo jpg > victim/photos/a.jpg; echo page > victim/index.html; echo mine > victim/notes.html
echo keep > victim/img/mine.png; echo mine > victim/depth.svg; echo '{"mine":1}' > victim/forma.build.json
echo "round $round before: $(find victim -type f | sort | tr '\n' ' ')"
T compile example.forma --lib library.forma --registry $R --policy policy.json --out victim 2>&1 | tail -1; echo "compile exit=${PIPESTATUS[0]}"
echo "after:  $(find victim -type f | sort | tr '\n' ' ')"
done
