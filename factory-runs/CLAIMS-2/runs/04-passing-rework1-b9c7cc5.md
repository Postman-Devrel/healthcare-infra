# Passing run: rework 1 commit

Commit b9c7cc5. Counts and verdicts only; no response bodies.

| Collection | View | Iterations | Requests | Assertions | Failed assertions |
|---|---|---|---|---|---|
| Insurance claims cases | claim_cases | 25 | 25 | 67 | 0 |
| Insurance claims caller ids | caller_id_cases | 10 | 10 | 10 | 0 |
| Insurance claims cases | claim_extra_cases | 13 | 13 | 39 | 0 |
| Insurance claims (regression) | none | 1 | 12 | 12 | 0 |
| Insurance claims outage (regression) | none | 1 | 3 | 3 | 0 |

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
| mismatch-other-claim | 3 | 0 |
| mismatch-off-by-one | 3 | 0 |
| id-as-string | 3 | 0 |
| id-missing | 3 | 0 |
| id-null | 3 | 0 |
| id-float | 3 | 0 |
| id-negative | 3 | 0 |
| id-zero | 3 | 0 |
| body-is-array | 3 | 0 |
| body-is-empty-object | 3 | 0 |
| body-is-null | 3 | 0 |
| body-is-string | 3 | 0 |
| body-is-zero | 3 | 0 |
| body-is-false | 3 | 0 |
| amount-missing | 3 | 0 |
| amount-as-string | 3 | 0 |
| status-missing | 3 | 0 |

## Result per caller id (Insurance claims caller ids)

| Case | Assertions passed | Assertions failed |
|---|---|---|
| exponent | 1 | 0 |
| hex | 1 | 0 |
| leading-space | 1 | 0 |
| trailing-space | 1 | 0 |
| plus-sign | 1 | 0 |
| leading-zeros | 1 | 0 |
| beyond-safe-range | 1 | 0 |
| negative | 1 | 0 |
| zero | 1 | 0 |
| decimal | 1 | 0 |

## Result per case (claim_extra_cases)

| Case | Assertions passed | Assertions failed |
|---|---|---|
| patient-not-found | 3 | 0 |
| patient-other-id | 3 | 0 |
| patient-non-string-name | 3 | 0 |
| patient-body-is-array | 3 | 0 |
| claim-patient-id-missing | 3 | 0 |
| claim-patient-id-boolean | 3 | 0 |
| claim-patient-id-exponent | 3 | 0 |
| claim-patient-id-dotdot | 3 | 0 |
| claim-patient-id-float | 3 | 0 |
| status-empty | 3 | 0 |
| status-null | 3 | 0 |
| status-number | 3 | 0 |
| amount-null | 3 | 0 |

## Patients calls, reject log line and service log per case (scripts/check-claims-cases.mjs, claim-cases.csv)

```
PASS  valid-basic                  
PASS  valid-zero-amount            
PASS  valid-denied                 
PASS  valid-patient-id-as-string   
PASS  valid-extra-upstream-fields  
PASS  unknown-claim                
PASS  bad-id-not-a-number          
PASS  missing-token                
PASS  mismatch-other-claim         
PASS  mismatch-off-by-one          
PASS  id-as-string                 
PASS  id-missing                   
PASS  id-null                      
PASS  id-float                     
PASS  id-negative                  
PASS  id-zero                      
PASS  body-is-array                
PASS  body-is-empty-object         
PASS  body-is-null                 
PASS  body-is-string               
PASS  body-is-zero                 
PASS  body-is-false                
PASS  amount-missing               
PASS  amount-as-string             
PASS  status-missing               
PASS  service log                  no line carries a credential or an Authorization header

25 cases, 25 passed, 0 failed; service log clean
```

## Same checker over factory/data/claim-extra-cases.csv

```
PASS  patient-not-found            
PASS  patient-other-id             
PASS  patient-non-string-name      
PASS  patient-body-is-array        
PASS  claim-patient-id-missing     
PASS  claim-patient-id-boolean     
PASS  claim-patient-id-exponent    
PASS  claim-patient-id-dotdot      
PASS  claim-patient-id-float       
PASS  status-empty                 
PASS  status-null                  
PASS  status-number                
PASS  amount-null                  
PASS  service log                  no line carries a credential or an Authorization header

13 cases, 13 passed, 0 failed; service log clean
```
