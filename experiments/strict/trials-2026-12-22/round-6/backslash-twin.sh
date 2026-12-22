#!/bin/sh
# Sixth round, pipeline trial. After a strict build into ./out that carries sub/a.svg, plant a file whose
# NAME holds a backslash. On the frozen tool (8a53116) verify exited 0; it now refuses the planted file.
printf '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>' > 'out/sub\a.svg'
