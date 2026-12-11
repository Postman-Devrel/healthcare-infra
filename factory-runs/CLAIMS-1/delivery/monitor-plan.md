# Monitor plan (not created)

Nothing was created in the Postman cloud. This is what I would set up after a person says yes.

## What a monitor can and cannot cover for CLAIMS-1
- It can watch the deployed route for the normal path: 200 body shape, 404, 400, 401 (the "Insurance claims" collection).
- It cannot prove the new behavior. A wrong claim answer cannot be provoked on the live service, so AC1, AC2, AC3 and AC5 stay covered only by the simulation checks in CI.
- The saved "Get claim" assertion expects claim 1 to be Jane Doe, amount 150: that is stand-in data. Against the live service it would fail or be meaningless. A monitor needs its own request against a claim that exists in the target, so it needs a person to pick a safe record, and a separate collection or environment (the committed environments cover the gateway, not this route).

## Proposed setup
- Target: the deployed `/api/insurance/claims/{id}` route, via a new environment with `baseUrl` and the key as a vault secret (`postman:variables`: `secret: true`, vault reference, no value in Git).
- Cadence: every 15 minutes, region to be chosen from `postman runner regions`, `--timezone` set explicitly.
- Command shape: `postman monitor create -c <collection-id> -e <environment-id> --no-run-now`. The collection ids are in `.postman/resources.yaml`; the monitor needs the collection in the cloud workspace, which is a cloud write.
- Alert: what to alert on and who receives it is a decision for the owner. A 502 `upstream_error` naming `claims-submission-service` is the signal that the new check is firing in production.

## Needs a person
Gate 2 (any cloud write), a safe claim id for the live target, a key in the vault, and the alert recipients.
