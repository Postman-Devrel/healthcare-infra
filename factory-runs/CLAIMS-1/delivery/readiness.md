# AI readiness: Insurance claims collection

Command: `postman collection ai-readiness "postman/collections/Insurance claims"` (local v3 directory, run on the final commit, before any documentation change).

| Measure | Result |
|---|---|
| Readiness | 100/100 (Excellent) |
| Complexity | 0/10 (Simple) |
| Doc coverage | high |
| Requests / examples | 4 / 2 |
| error_codes_count | 1 (only the 404 has a saved example) |

Findings that would change a caller's behavior:

1. The only saved error example is the 404. There is no example for the 502 `upstream_error` this change adds, so an agent reading the collection will not see it. Proposed in `documentation.md`; the score would not move, but the contract would be complete.
2. The scorer's own recommendation is to document where the bearer token comes from. The collection uses the local dev key `demo-key`. How a real caller gets a key is not written down anywhere in this repository's collection, and I did not invent it.

A score of 100 measures consumability, not correctness. It says nothing about whether the route returns the right claim; that is the collection and log checks.

Not run: a `--min-score` gate. At 100 with 4 requests the threshold would add little; if one is wanted, 90 would leave room for new requests without a failing build.
