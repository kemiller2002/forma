# FCR-004: can someone new to Forma build an ordinary form with the strict form library?

Fresh holdouts for the layout family LAY-FORM-SECTIONED, as FCR-R48, R81 and R121 ask.

## Set before any trial

- **Briefs:** three, in `briefs/`. An agent wrote them from general knowledge. It was told not to read any file on the machine and to name no design system. Nobody who maintains the library read them before the authors finished.
- **Authors:** three, one brief each. Each starts with no knowledge of Forma, gets the brief and the documentation a consumer gets, and may not read experiments, findings or tests.
- **Frozen:** the commit that adds this file. The library, contract, CSS and tool do not change while a trial runs.
- **Counts as met:** a numbered requirement of the brief that a reviewer who did not write the page can confirm in the rendered page or the compiled markup. A requirement the library cannot express is not met, whoever is to blame.
- **Pass:** the page compiles under the strict profile with no exception, every requirement that the family's scope covers is met, and the reviewer finds no defect that would lose an answer or stop a person from finishing.
- **Stop rule:** a page that does not pass is reported as it is. The library may then be fixed, but the same brief cannot be used again as a holdout.

## Digests

| Brief | SHA-256 |
| --- | --- |
| brief-1.md | `34e9b41dba3f970a6eb19fa8fb07216b10bc0e44f62c3d860f71fcdd18e76bf6` |
| brief-2.md | `384975da5a80157e6fd1b5352243c2f488d09fcbca8d985eef871d96c2eaa861` |
| brief-3.md | `eccd5d27e9c676eaaead76868c3eb054fbbbca03542f0202d4415913dfc5661d` |

## Round 2, set before its trials

Round 1 ended with no page passing. The library is being changed, so round 2 uses three new briefs from another isolated writer, told only which three domains to avoid. The rules above hold. File upload is known to be missing from the library (Limen has file support; Forma has no composition for it) and counts against a page that needs it.

| Brief | SHA-256 |
| --- | --- |
| brief-4.md | `15bde4bf473ca3fb88771df36e49205835cec2f40b0e451c68c40a7888184583` |
| brief-5.md | `a93170d1b6395f1d766888fe02dbbceffdb8b028f14501d0b9d5bb77b4bd369e` |
| brief-6.md | `183c36e0c93f52475b1f6d8c25f66d61fef952e039ffda3aac2c58bd04ed6eb3` |

Frozen for round 2: commit `8f6d082b4f850caf8bd9c85f6b5d7610b5e00618`, package SHA-256 `25938f853040decb1891d9060838f60bc273c442ce257775c0b08ac9d35ff154`. The authors work from the packed package.

## Round 3, set before its trials

Round 2 ended with no page passing. Three new briefs from another isolated writer, told only which six domains to avoid. The rules above hold.

| Brief | SHA-256 |
| --- | --- |
| brief-7.md | `b2b8e5933c665c38719b8b072fcf16b0fdf7589434761d8a602cc8e2d1494428` |
| brief-8.md | `f7da8ecb97b722262b661d9db396e88cc6c4f14b5404d73d59962392a90bd958` |
| brief-9.md | `e21b643c60838e579f70c4570b0c87c372462d10cb0e8640b4643b4a21245409` |

Frozen for round 3: commit `90970f2` of the form library, package SHA-256 `c301381882e125211729154f9cdc5a8583f982a98d0a8d5115ba0e70ba4d7b7a`. The authors work from the packed package.
