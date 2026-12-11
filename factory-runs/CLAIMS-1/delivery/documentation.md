# Documentation change for GET /api/insurance/claims/{id}

Proposed text for `postman/collections/Insurance claims/.resources/definition.yaml` (the collection description). Not applied: it belongs in the PR with the change, and nothing is published. Source of the behavior: `frontend/api/insurance/claims/[id].ts` at 3c22975 and the checks that passed on it (runs/05-3c22975.md).

Add to the description, after the paragraph about `insurance_id`:

```
  The service only returns the claim that was asked for. If claims-submission-service answers with a
  different claim, or with a response that is not a single object with a numeric `id` (an array, an object
  without an `id`, a string `id`, `null`), the route answers 502 `upstream_error` with
  `error.detail.upstream: claims-submission-service`. The body carries no claim data, and patients-service
  is not called. 404 means the claims service has no such claim. These checks are in the
  "Insurance claims outage" collection.
```

Proposed saved example (not created): a `502 Bad Gateway` example for "Get claim" in the outage collection, body:

```json
{ "error": { "code": "upstream_error", "message": "claims-submission-service did not return the requested claim", "detail": { "upstream": "claims-submission-service" } } }
```

The message text and detail shape were observed in the passing run; the example uses only that, no claim data.

Not documented, because it was not established: the real claims service's behavior when it returns a wrong claim, and whether callers outside this repository handle a new 502 for a case that used to return 200.
