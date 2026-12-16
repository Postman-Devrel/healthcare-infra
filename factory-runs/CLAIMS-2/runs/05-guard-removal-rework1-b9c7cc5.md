# Guard removal for the guards added in rework 1 (S5)

Commit b9c7cc5 with one guard removed at a time, then restored with `git checkout` (working tree clean after each). Counts only. "Cases" is claim_cases (67 assertions), "extra" is claim_extra_cases (39 assertions).

| Guard removed | Failed assertions, cases | Failed assertions, extra | Checker (cases / extra) | Insurance claims regression (12 assertions) |
|---|---|---|---|---|
| Patient answer id equals the patient asked for (`acceptPatient`) | 0 | 3 | 25 pass / 12 pass, 1 fail | not run |
| Patient names are text or absent | 0 | 3 | 25 pass / 12 pass, 1 fail | not run |
| `isPatientRef` on the claim's patient_id | 0 | 4 | 25 pass / 9 pass, 4 fail | not run |
| Empty status rejected (`body.status !== ""`) | 0 | 3 | 25 pass / 12 pass, 1 fail | not run |
| Fixed "has no patient" message (message echoes the patient id again) | 0 | 1 | 25 pass / 13 pass | not run |
| cors.ts logs the Authorization header again | 0 | 0 | service log not clean, both runs | not run |
| auth.ts returns 403 for a wrong token again | not run | not run | not run | 1 failed |
| hc-patients bearer check removed | not run | not run | not run | 1 failed |
| hc-claims-submission bearer check removed | not run | not run | not run | 2 failed |

Earlier guard removals (id, amount, status, isRecord, caller id pattern) are in 03-guard-removal-45abed9.md.
