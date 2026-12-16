# Monitor plan (a plan only; nothing created)

Creating a monitor writes to the Postman cloud, so it needs a yes at Gate 2 and the answers below.

## What a monitor can and cannot watch for this ticket

The failure the ticket is about, claims-submission-service answering with a different claim, cannot be provoked on the live service. A monitor therefore cannot prove the guard. It can watch what the guard protects:

| Check | Target | Assertion |
|---|---|---|
| Identity holds | GET `/api/insurance/claims/{known id}` on the deployed gateway | 200, exactly the four keys, and `insurance_id` equals the id in the URL |
| Auth holds | the same request with no key | 401 `unauthorized` |
| Wrong key | the same request with a wrong key | 401 `unauthorized` (it was 403 before this change) |

These are new requests; they do not exist in the repository yet. The existing "Insurance claims" collection cannot be the monitor's collection: it needs the local simulation and the local service.

## Proposed settings (to confirm)

- Cadence: hourly, in the timezone the on-call team uses. Hosted region, since the gateway is public.
- Key: a Postman secret variable (`postman:variables`), never a literal in the collection or the monitor.
- Notifications: whoever owns the existing `healthcare-monitor` alerts.
- Run history in the workspace the repository is bound to.

## Needs a person

1. Which claim id is safe to read every hour on the deployed gateway, and is that data synthetic.
2. The deployed base URL and who owns the key.
3. A yes to create the monitor and to push the collection it runs.

Not verified: the deployed route, real claims data and the existing monitor's configuration.
