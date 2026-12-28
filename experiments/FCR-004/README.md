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
