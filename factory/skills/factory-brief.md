# factory-brief

Use at station 3, after Intake and Context. The output is the brief in `factory/templates/brief.md`, shown in the conversation. A person reads it and says go.

## Load first
`postman:api-engineer`, `postman:api-discovery`, `postman:workspaces`, and `postman:api-testing` for the verification plan.

## Steps
1. Goal in one or two sentences, from the ticket.
2. Context found: the route and its dependencies, the consumers, the existing collections and simulations that cover it, the Postman CLI state. Say where each fact came from, for example a Context Graph answer or a file. Say what the context cannot tell you.
3. Decisions for a person. Each has your recommendation and the reason. Include any choice that changes behavior outside the ticket's wording.
4. Verification plan. One row per acceptance criterion: the check that will prove it, the simulated behavior it needs, and whether it can be proven locally. Say which criteria cannot be proven locally and why.
5. Plan: the worktree and branch, what commit 1 holds (checks and stand-ins only), what commit 2 holds (the change), the runs you will do, and which delivery files you will write.
6. Not going to verify: the things this run cannot show, such as the real service, production and the deployed route.
7. List the Postman skills you loaded.
8. End with: "Say go to start, or change any decision first." Then stop.

## Rules
- Create no worktree and edit no file before the go.
- A check that cannot fail is not a check. For each assertion, say how it fails on the current code.
