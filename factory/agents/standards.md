# Standards the review lenses enforce

These are the team's engineering standards for routes that compose data from other services. The lenses read them at station 6 and check every route the change touches, not only the lines it changes. A change that touches a route owns that route meeting these standards.

| # | Standard | If a route does not meet it |
|---|---|---|
| S1 | Trust boundary. Every upstream response used to build a reply is checked to belong to the record the caller asked for (matching id, expected shape and types) before any field from it is used. This applies to every hop, not only the first. | blocker |
| S2 | Caller input. An id from the caller is a plain decimal id (`^[1-9][0-9]*$`) inside the safe integer range. Anything else, including exponent, hex, spaces, a plus sign or leading zeros, returns 400. | blocker |
| S3 | Errors and logs. Error bodies and log lines carry codes and the ids the caller sent, plus at most the id of the record the upstream returned. They never carry another field value or another identifier from any record. | blocker |
| S4 | Stand-ins. A stand-in answers in the same error shape as the real service and enforces the same authentication. A check that only passes because a stand-in is lenient is not a check. | gap, or blocker if a check depends on it |
| S5 | Every guard can fail. For every branch that rejects an upstream answer, or that the ticket's acceptance criteria require, there is a stand-in that triggers it and a check that fails when the guard is removed. A required guard that no row can fail means the green run proves nothing about it. | blocker for a guard the ticket requires, gap for any other guard |
| S6 | Checks never get weaker. A check that replaces or sits beside an existing regression check asserts at least what that check asserted, values included, not only types and key sets. | blocker |

Each finding names the standard it breaks, for example `S1`.
