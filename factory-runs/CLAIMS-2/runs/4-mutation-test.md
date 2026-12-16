# Run 4: mutation test of the route's guards

Each row removes one guard from `frontend/api/insurance/claims/[id].ts`, re-runs both dataset views and the log check, and restores the route. The route in the repository is unchanged by this run. Counts only.

| Mutation | Failed assertions (all_cases / guard_cases) | Cases that went red | Log check | Caught |
|---|---|---|---|---|
| M1 drop the id equality test | 40 / 0 | 8 (2 mismatch rows, 6 id rows) | 9 failed | yes |
| M2 drop the amount type test only | 0 / 0 | none | 0 failed | no, equivalent: the finite-number test rejects the same rows |
| M2b drop the finite-number test only (after adding row amount-infinite) | 0 / 5 | amount-infinite | 2 failed | yes |
| M3 drop both amount tests | 10 / 0 | amount-missing, amount-as-string | 3 failed | yes |
| M4 drop the status type and empty tests | 5 / 0 | status-missing | 2 failed | yes |
| M5 drop the empty-status test only | 0 / 0, then 0 / 5 after adding row status-empty | status-empty | 2 failed | yes, after the added row |
| M6 drop the patient_id check | 0 / 4 | patient-id-missing, patient-id-not-an-id | 3 failed | yes |
| M7 drop the claim object test | 3 / 0 | body-is-null | 2 failed | yes, by one row only |
| M8 drop the patients id match | 0 / 4 | patient-wrong-id | 0 failed | yes |
| M9 drop the patients names test | 0 / 4 | patient-names-missing | 0 failed | yes |
| M10 drop the rejection log line | 0 / 0 | none | 20 failed | yes, by the log check |
| M11 allow leading zeros in the id | 0 / 3 | id-leading-zeros | 0 failed | yes |

M7 shows the "not a single object" guard is proven by the null row alone: array, string and empty-object bodies are also rejected by the id test, and passed on the unchanged route (run 1).
Mutations were not run for the patient names accepted as null, the caller-id edge values the lenses listed, or the non-JSON and 5xx upstream branches.
