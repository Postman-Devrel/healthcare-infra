# Failing run: checks only, route unchanged

Commit e32c63f. Counts and verdicts only; no response bodies.

| Collection | View | Iterations | Requests | Assertions | Failed assertions |
|---|---|---|---|---|---|
| Insurance claims cases | claim_cases | 25 | 25 | 67 | 43 |
| Insurance claims caller ids | caller_id_cases | 10 | 10 | 10 | 7 |
| Insurance claims (regression) | none | 1 | 7 | 7 | 0 |
| Insurance claims outage (regression) | none | 1 | 2 | 2 | 0 |

## Result per case (Insurance claims cases)

| Case | Assertions passed | Assertions failed |
|---|---|---|
| valid-basic | 2 | 0 |
| valid-zero-amount | 2 | 0 |
| valid-denied | 2 | 0 |
| valid-patient-id-as-string | 2 | 0 |
| valid-extra-upstream-fields | 2 | 0 |
| unknown-claim | 2 | 0 |
| bad-id-not-a-number | 2 | 0 |
| missing-token | 2 | 0 |
| mismatch-other-claim | 0 | 3 |
| mismatch-off-by-one | 0 | 3 |
| id-as-string | 0 | 3 |
| id-missing | 0 | 3 |
| id-null | 0 | 3 |
| id-float | 0 | 3 |
| id-negative | 0 | 3 |
| id-zero | 0 | 3 |
| body-is-array | 2 | 1 |
| body-is-empty-object | 3 | 0 |
| body-is-null | 0 | 3 |
| body-is-string | 3 | 0 |
| body-is-zero | 0 | 3 |
| body-is-false | 0 | 3 |
| amount-missing | 0 | 3 |
| amount-as-string | 0 | 3 |
| status-missing | 0 | 3 |

## Result per caller id (Insurance claims caller ids)

| Case | Assertions passed | Assertions failed |
|---|---|---|
| exponent | 0 | 1 |
| hex | 0 | 1 |
| leading-space | 0 | 1 |
| trailing-space | 0 | 1 |
| plus-sign | 0 | 1 |
| leading-zeros | 0 | 1 |
| beyond-safe-range | 0 | 1 |
| negative | 1 | 0 |
| zero | 1 | 0 |
| decimal | 1 | 0 |

## Patients calls and reject log line per case (scripts/check-claims-cases.mjs)

```
PASS  valid-basic                  
PASS  valid-zero-amount            
PASS  valid-denied                 
PASS  valid-patient-id-as-string   
PASS  valid-extra-upstream-fields  
PASS  unknown-claim                
PASS  bad-id-not-a-number          
PASS  missing-token                
FAIL  mismatch-other-claim         patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  mismatch-off-by-one          patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  id-as-string                 patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  id-missing                   patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  id-null                      patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  id-float                     patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  id-negative                  patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  id-zero                      patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  body-is-array                0 reject log lines, expected 1
FAIL  body-is-empty-object         0 reject log lines, expected 1
FAIL  body-is-null                 0 reject log lines, expected 1
FAIL  body-is-string               0 reject log lines, expected 1
FAIL  body-is-zero                 0 reject log lines, expected 1
FAIL  body-is-false                0 reject log lines, expected 1
FAIL  amount-missing               patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  amount-as-string             patients calls 1, expected 0; 0 reject log lines, expected 1
FAIL  status-missing               patients calls 1, expected 0; 0 reject log lines, expected 1

25 cases, 8 passed, 17 failed
```
