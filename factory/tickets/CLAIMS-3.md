# CLAIMS-3: Close the open guard and coverage gaps on claim lookup, and make its regression collections run from a clean checkout

Drafted from the open findings of the CLAIMS-2 factory run (`factory-runs/CLAIMS-2/evidence.md`). It does not change what CLAIMS-2 decided; it makes those decisions provable and removes a red baseline.

## Acceptance criteria
1. From a clean checkout, `postman collection run "postman/collections/Insurance claims" --simulation postman/simulations/insurance-dev.sim.yaml --port 4300` passes all 7 requests, and the `Insurance claims outage` collection passes both of its requests with its documented setup. The stand-ins start under the installed Postman CLI without `require('fs')`.
2. A claims answer whose `status` is `null` or a number, whose `amount` is `null`, or whose `patient_id` is `0`, `-1`, `1.5`, `"01"` or `null`, is rejected with 502 `upstream_error` naming `claims-submission-service`, and the patients service is not called. Each has its own case row.
3. A patients answer whose body is `null`, a bare string or `{}` is rejected with 502 `upstream_error` naming `patients-service`, not a 500. A patient whose `first_name` or `last_name` is `null` returns 200 with the remaining name. Each has its own case row.
4. A request with a bad id and no token returns 401, and a `POST` with a valid token returns 405. The claims service is not called in either case.
5. Caller ids `5%20`, `5.0`, `0`, `-5` and `9007199254740992` return 400 without calling the claims service. The id `9007199254740991` reaches the claims service.
6. When the patients service answers the wrong patient, a malformed patient, or a non-JSON body, one log line names the requested claim id and, at most, the id of the record the patients service returned, and no other field. The log check covers it.
7. The claims and patients stand-ins require a valid bearer token on their test-control routes (`/__reset`, `/__calls`), and the checks send it.
8. A non-JSON 200 and a 503 from the claims service each have a case row asserting the 502 shape, `detail.upstream` and `detail.status`.
9. A mutation run that removes each route guard in turn (as in `factory-runs/CLAIMS-2/runs/4-mutation-test.md`) leaves no surviving mutant that is not shown to be equivalent, and the run file says so.
10. Before this ticket ships, the types the real claims-submission-service uses for `id`, `patient_id`, `amount` and `status` are checked against a real non-production record, and the result is written into `postman/simulations/claims-cases-dev.context.yaml`.
