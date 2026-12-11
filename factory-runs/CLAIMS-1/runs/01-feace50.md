# Run 01: commit feace50

checks and stand-ins only (before the array check was tightened and null added).

Service: `scripts/dev-insurance.sh` (4400 healthy, 4401 claims-down, 4402 patients-down, 4403 claims-wrong). Simulations: `insurance-dev` on 4300, `insurance-dev-outage` on 4301. Run with `--no-report-events`: nothing was written to the Postman cloud. Console output holds statuses and assertion names only; the `--output` run reports (which hold response bodies) are not kept.

## Insurance claims (regression)

```

▸ Simulation: insurance-dev.sim.yaml
  11:15:43.393  mock started        hc-patients     Mock "hc-patients" serving at http://localhost:4300/patients
  11:15:43.393  mock started        hc-claims-submission Mock "hc-claims-submission" serving at http://localhost:4300/claims
  11:15:43.395  run started         Runner          Collection run started against simulation "insurance-dev" (2 members)
Running your collection...
postman

Insurance claims

Root Get claim

  GET http://localhost:4400/api/insurance/claims/1 [200 OK, 417 B, 1219 ms]
  Pass  200 with exactly the ticket shape

Root Get unknown claim

  GET http://localhost:4400/api/insurance/claims/999 [404 Not Found, 412 B, 303 ms]
  Pass  404 not_found in the standard error shape

Root Get claim without token

  GET http://localhost:4400/api/insurance/claims/1 [401 Unauthorized, 418 B, 241 ms]
  Pass  401 unauthorized in the standard error shape

Root Get claim with non-numeric id

  GET http://localhost:4400/api/insurance/claims/abc [400 Bad Request, 420 B, 230 ms]
  Pass  400 bad_id in the standard error shape

---------------------------------------------------------------------------
|                         |              executed |                failed |
--------------------------+-----------------------+------------------------
|              iterations |                     1 |                     0 |
--------------------------+-----------------------+------------------------
|                requests |                     4 |                     0 |
--------------------------+-----------------------+------------------------
|            test-scripts |                     4 |                     0 |
--------------------------+-----------------------+------------------------
|      prerequest-scripts |                     0 |                     0 |
--------------------------+-----------------------+------------------------
|              assertions |                     4 |                     0 |
---------------------------------------------------------------------------
| total run duration: 2.1 s                                               |
---------------------------------------------------------------------------
| total data received: 273 B (approx)                                     |
---------------------------------------------------------------------------
| average response time: 498 ms [min: 230 ms, max: 1219 ms, s.d.: 416 ms] |
---------------------------------------------------------------------------

▸ Simulation Summary

----------------------------------------------------------
| Mock                 | Requests | Affected | Scenarios |
-----------------------+----------+----------+------------
| hc-patients          | 1        | 0        | -         |
-----------------------+----------+----------+------------
| hc-claims-submission | 2        | 0        | -         |
----------------------------------------------------------

Scenarios caused 0 of 3 total mock responses to be altered.

▸ Simulation Run Results

------------------------------------------------
| Folder | Requests | Passed | Failed | Status |
---------+----------+--------+--------+---------
| (root) |        4 |    4/4 |      0 | PASS   |
------------------------------------------------

Simulation Impact: 0 of 3 mock responses altered
All 4 assertions passed against baseline (unaltered) mock responses.

SIMULATION RUN: PASSED (4/4 assertions, 4/4 requests, 0 failures)

  Folder: /private/tmp/claude-502/-Users-talia-kohan-postman-com-Postman-healthcare-infra/16b670fa-e805-4640-ae21-bfdfeca4547d/scratchpad/runs/commit1/regression-claims
    ↳ insurance-claims-2026-12-11-11-15-43.collection-run-summary.yaml
    ↳ insurance-claims-2026-12-11-11-15-43.collection-run-executions.yaml

  Folder: /private/tmp/claude-502/-Users-talia-kohan-postman-com-Postman-healthcare-infra/16b670fa-e805-4640-ae21-bfdfeca4547d/scratchpad/runs/commit1/regression-claims
    ↳ insurance-claims-2026-12-11-11-15-43.collection-run-summary.yaml
    ↳ insurance-claims-2026-12-11-11-15-43.collection-run-executions.yaml
exit 0
```

## Insurance claims outage

```

▸ Simulation: insurance-dev-outage.sim.yaml
  11:15:48.814  mock started        hc-patients-down Mock "hc-patients-down" serving at http://localhost:4301/patients-down
  11:15:48.814  mock started        hc-claims-submission-down Mock "hc-claims-submission-down" serving at http://localhost:4301/claims-down
  11:15:48.814  mock started        hc-claims-submission-wrong Mock "hc-claims-submission-wrong" serving at http://localhost:4301/claims-wrong
  11:15:48.815  run started         Runner          Collection run started against simulation "insurance-dev-outage" (3 members)
Running your collection...
postman

Insurance claims outage

Root Get claim while claims service is down

  GET http://localhost:4401/api/insurance/claims/1 [502 Bad Gateway, 502 B, 524 ms]
  Pass  502 naming claims-submission-service

Root Get claim while patients service is down

  GET http://localhost:4402/api/insurance/claims/1 [502 Bad Gateway, 484 B, 948 ms]
  Pass  502 naming patients-service

Root Get claim when claims service answers correctly

  GET http://localhost:4403/api/insurance/claims/1 [200 OK, 417 B, 525 ms]
  Pass  200 with the ticket shape for a matching claim

Root Get claim when claims service answers with a different claim

  GET http://localhost:4403/api/insurance/claims/2 [200 OK, 428 B, 256 ms]
  1. 502 upstream_error naming claims-submission-service
  2. nothing from the rejected response is in the body

Root Get claim when claims service answers with an array

  GET http://localhost:4403/api/insurance/claims/3 [502 Bad Gateway, 475 B, 245 ms]
  Pass  502 upstream_error naming claims-submission-service
  Pass  nothing from the rejected response is in the body

Root Get claim when claims service answers without an id

  GET http://localhost:4403/api/insurance/claims/4 [200 OK, 410 B, 277 ms]
  3. 502 upstream_error naming claims-submission-service
  4. nothing from the rejected response is in the body

Root Get claim when claims service answers with a string id

  GET http://localhost:4403/api/insurance/claims/5 [200 OK, 429 B, 244 ms]
  5. 502 upstream_error naming claims-submission-service
  6. nothing from the rejected response is in the body

--------------------------------------------------------------------------
|                         |              executed |               failed |
--------------------------+-----------------------+-----------------------
|              iterations |                     1 |                    0 |
--------------------------+-----------------------+-----------------------
|                requests |                     7 |                    0 |
--------------------------+-----------------------+-----------------------
|            test-scripts |                     7 |                    0 |
--------------------------+-----------------------+-----------------------
|      prerequest-scripts |                     0 |                    0 |
--------------------------+-----------------------+-----------------------
|              assertions |                    11 |                    6 |
--------------------------------------------------------------------------
| total run duration: 3.2 s                                              |
--------------------------------------------------------------------------
| total data received: 721 B (approx)                                    |
--------------------------------------------------------------------------
| average response time: 431 ms [min: 244 ms, max: 948 ms, s.d.: 241 ms] |
--------------------------------------------------------------------------

  #  failure         detail                                                                      
                                                                                                 
 1.  AssertionError  502 upstream_error naming claims-submission-service                         
                     expected response to have status code 502 but got 200                       
                     at assertion:0 in test-script                                               
                     inside "Get claim when claims service answers with a different claim"       
                                                                                                 
 2.  AssertionError  nothing from the rejected response is in the body                           
                     expected [ Array(4) ] to deeply equal [ 'error' ]                           
                     at assertion:1 in test-script                                               
                     inside "Get claim when claims service answers with a different claim"       
                                                                                                 
 3.  AssertionError  502 upstream_error naming claims-submission-service                         
                     expected response to have status code 502 but got 200                       
                     at assertion:0 in test-script                                               
                     inside "Get claim when claims service answers without an id"                
                                                                                                 
 4.  AssertionError  nothing from the rejected response is in the body                           
                     expected [ 'patient_name', 'amount', 'status' ] to deeply equal [ 'error' ] 
                     at assertion:1 in test-script                                               
                     inside "Get claim when claims service answers without an id"                
                                                                                                 
 5.  AssertionError  502 upstream_error naming claims-submission-service                         
                     expected response to have status code 502 but got 200                       
                     at assertion:0 in test-script                                               
                     inside "Get claim when claims service answers with a string id"             
                                                                                                 
 6.  AssertionError  nothing from the rejected response is in the body                           
                     expected [ Array(4) ] to deeply equal [ 'error' ]                           
                     at assertion:1 in test-script                                               
                     inside "Get claim when claims service answers with a string id"             

▸ Simulation Summary

----------------------------------------------------------------
| Mock                       | Requests | Affected | Scenarios |
-----------------------------+----------+----------+------------
| hc-patients-down           | 1        | 1        | error: 1  |
-----------------------------+----------+----------+------------
| hc-claims-submission-down  | 1        | 1        | error: 1  |
-----------------------------+----------+----------+------------
| hc-claims-submission-wrong | 5        | 0        | -         |
----------------------------------------------------------------

Scenarios caused 2 of 7 total mock responses to be altered.

▸ Simulation Run Results

------------------------------------------------
| Folder | Requests | Passed | Failed | Status |
---------+----------+--------+--------+---------
| (root) |        7 |   5/11 |      6 | FAIL   |
------------------------------------------------

Simulation Impact: 2 of 7 mock responses altered

SIMULATION RUN: FAILED (5/11 assertions, 6 failures)

  Folder: /private/tmp/claude-502/-Users-talia-kohan-postman-com-Postman-healthcare-infra/16b670fa-e805-4640-ae21-bfdfeca4547d/scratchpad/runs/commit1/outage
    ↳ insurance-claims-outage-2026-12-11-11-15-49.collection-run-summary.yaml
    ↳ insurance-claims-outage-2026-12-11-11-15-49.collection-run-executions.yaml

  Folder: /private/tmp/claude-502/-Users-talia-kohan-postman-com-Postman-healthcare-infra/16b670fa-e805-4640-ae21-bfdfeca4547d/scratchpad/runs/commit1/outage
    ↳ insurance-claims-outage-2026-12-11-11-15-49.collection-run-summary.yaml
    ↳ insurance-claims-outage-2026-12-11-11-15-49.collection-run-executions.yaml
exit 1
```

## Log check (scripts/check-claim-rejection-log.sh)

```
FAIL AC3 patients-service called once (the control), not for the 4 rejected claims (saw 4)
FAIL AC5 log names requested 2 and returned 77
FAIL AC5 log names requested 3 and returned invalid
FAIL AC5 log names requested 4 and returned invalid
FAIL AC5 log names requested 5 and returned invalid
PASS AC5 log has no claim fields from a rejected response
exit 5
```

## Calls the healthy simulation received (routeKey, method, path, status)

```
claims	GET	/api/claims_submission/1	-> 200
patients	GET	/api/patients/1	-> 200
patients	GET	/api/patients/1	-> 200
patients	GET	/api/patients/1	-> 200
patients	GET	/api/patients/1	-> 200
```

## Rejection log lines from the service

```

```
