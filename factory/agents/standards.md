# Standards the review lenses enforce

These are the team's engineering standards for routes that compose data from other services. The lenses read them at station 6 and check every route the change touches, not only the lines it changes. A change that touches a route owns that route meeting these standards.

| # | Standard | If a route does not meet it |
|---|---|---|
| S1 | Trust boundary. Every upstream response used to build a reply is checked to belong to the record the caller asked for (matching id, expected shape and types) before any field from it is used. This applies to every hop, not only the first. | blocker |
| S2 | Caller input. An id from the caller is a plain decimal id (`^[1-9][0-9]*$`) inside the safe integer range. Anything else, including exponent, hex, spaces, a plus sign or leading zeros, returns 400. | blocker |
| S3 | Errors and logs. Error bodies and log lines carry codes and the ids the caller sent, plus at most the id of the record the upstream returned. They never carry another field value, another identifier from any record, or a credential (a key, a token, an Authorization header). | blocker |
| S4 | Stand-ins. A stand-in answers in the same error shape as the real service and enforces the same authentication. A stand-in that serves data to a request with no key or a wrong key is a blocker: every check run against it can pass with a wrong key. | blocker |
| S5 | Every guard can fail. For every branch that rejects an upstream answer, or that the ticket's acceptance criteria require, there is a stand-in that triggers it and a check that fails when the guard is removed. A required guard that no row can fail means the green run proves nothing about it. | blocker for a guard the ticket requires, gap for any other guard |
| S6 | Checks never get weaker. A check that replaces or sits beside an existing regression check asserts at least what that check asserted, values included, not only types and key sets. | blocker |
| S7 | Documented contract. Every status code and error code the route and the helpers it imports return matches the documented contract in `postman/collections/`. A missing or invalid bearer token is 401 `unauthorized`. | blocker |

The lenses review the route, every file it imports, and every collection, dataset and stand-in a check in this run uses. Each finding names the standard it breaks, for example `S1`.
