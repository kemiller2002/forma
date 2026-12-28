
## Checked again on the final package, 2026-12-28

The change was moved to the final 2.2.0 build of the branch. Engine tests: 135 of 135. Browser tests in Chromium: 86 of 86. All of Studio's page checks pass. An earlier full run of an almost identical version in Chromium, Firefox and WebKit passed 255 of 258; the other three were one test that used an old button name, since corrected and passing in all three.

New in the change: focus moves to the nearest named region when a control removes itself, older browsers see a notice, and palette buttons and fields have plain names. Still open: a long label can make a node taller than the engine records, so that it overlaps its neighbor, and each row of the structure list has two tab stops.

Whoever takes a new Forma build must build the site, run `forma:pin`, and build again, because the pin covers the stylesheet that the build copies.
