#!/bin/sh
# Output page re-encoded (BOM / UTF-16 / UTF-32) after compile: bytes differ from the manifest digest, verify exits 0.
. /tmp/claude-0/s/439161133636/scratchpad/trials/y/env.sh
for enc in utf8bom utf-16le utf-16be utf-32le utf-32be; do
  fresh findings/encoding/work-$enc >/dev/null; comp example.forma 2>&1 | tail -1
  case $enc in
    utf8bom) printf '\357\273\277' > y; cat out/example.html >> y;;
    utf-16le) printf '\377\376' > y; iconv -f utf-8 -t $enc out/example.html >> y;;
    utf-16be) printf '\376\377' > y; iconv -f utf-8 -t $enc out/example.html >> y;;
    utf-32le) printf '\377\376\000\000' > y; iconv -f utf-8 -t $enc out/example.html >> y;;
    utf-32be) printf '\000\000\376\377' > y; iconv -f utf-8 -t $enc out/example.html >> y;;
  esac
  mv y out/example.html
  echo "$enc: manifest says $(grep -A1 example.html out/forma.build.json | tail -1 | tr -d ' ')"; echo "$enc: file is      $(sha256sum out/example.html | cut -c1-64) ($(wc -c < out/example.html) bytes)"
  ver 2>&1 | tail -1
done
