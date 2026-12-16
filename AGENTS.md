For any API related work, refer to the `postman/skills` folder.
To send an HTTP request against a service in this repository, use `postman request`: it resolves this repository's environment variables and auth, and an assertion written there carries over into the collection unchanged.

## Postman skills
<!-- postman-skills-required:start -->
- Load the matching `postman:*` skill with the Skill tool before each kind of API work, yourself, even when another agent will do the work. Loading it is the orchestrator's job. Tell any delegate which skills apply and what they say.
- Prefer the plugin skill over a repo-local equivalent. Load `postman:api-discovery` before any Context Graph call (`postman context-graph ask`, the Context Graph MCP tools) and before running `context-graph-check`.
- Use every skill the work touches:
  - `postman:api-engineer` first, for any change to an API or its route.
  - `postman:api-discovery` and `postman:workspaces` for context: consumers, dependencies, and which workspace and collections cover it.
  - `postman:collection-schema-v3` whenever a collection, environment or request file is written or edited.
  - `postman:variables` whenever a key, token or environment value is involved.
  - `postman:api-mocking` when a stand-in for an API has to be built, and `postman:api-simulation` to run the service against stand-ins or failing dependencies.
  - `postman:api-testing` to run saved requests and assertions and report the counts.
  - `postman:datasets` when checks run over a set of inputs, `postman:performance-testing` for load, `postman:webhook-testing` for incoming webhooks.
  - `postman:api-documentation` and `postman:ai-readiness` for the changed endpoint: write the documentation change and the readiness findings as local files.
  - `postman:ci-integration` and `postman:api-monitoring`: propose the CI gate and the monitor as local changes or a written plan.
  - `postman:flows` and `postman:postman-mcp-server` when the work uses flows or the Postman MCP tools.
- Anything that writes to the Postman cloud (creating a monitor or mock, pushing a collection or simulation, publishing docs) needs a yes from the user first.
- In the final message, say which `postman:*` skills fired and which did not, with the reason. Inside the software factory (`factory/FACTORY.md`) this applies to every stage.
<!-- postman-skills-required:end -->
- Keep them current. Run `postman skills status` (and `postman skills update` when it reports behind) for the copies in `postman/skills/`, `claude plugin update postman@postman` for the plugin, and `postman update` for the CLI.

## Software factory
- This repo has a software factory in `factory/`. When asked to run a ticket through it, read `factory/FACTORY.md` and `factory/workflow.md`, then follow `factory/commands/factory-run.md`. The tickets are in `factory/tickets/`.
- The factory's commands, skills and review-lens agents are the files in `factory/commands/`, `factory/skills/` and `factory/agents/`. Use them. Do not improvise a different workflow.
- A person decides at two gates: the go on the brief, and anything that pushes, opens a PR, comments on a ticket or writes to the Postman cloud.
- The factory runs with Claude Code and the Postman plugin skills only. Do not load `forge-delegate` or hand any station to another agent tool. Read, search, run and edit with Claude Code directly, and run the three review lenses as Claude Code subagents.

## Local development
- This repo runs as one app. The service fleet listed in `registry.yaml` is not deployed, so do not try to run other services (`run.sh` and `docker-compose.yml` will not work). Test against Postman simulations in `postman/simulations/` instead.
- Local development shares the production Supabase project. Never point local work at it.
- A handler that calls another service over HTTP reads each upstream base URL from an env var (`PATIENTS_API_URL`, `CLAIMS_API_URL`, `BILLING_API_URL`, `NOTIFICATIONS_API_URL`, falling back to `GATEWAY_BASE_URL`), so a simulation can stand in for the dependency.
- `scripts/dev-insurance.sh` runs the routes under `frontend/api/insurance/` and `frontend/api/patients/[id]/` (patient contact updates, simulation `patient-contact-dev.sim.yaml`) locally on port 4400 with those env vars pointed at a simulation on port 4300. The simulation is `postman/simulations/insurance-dev.sim.yaml`. Name each member's route key after its dependency (`patients`, `claims`, `billing`) and add a member only when the work needs that dependency. To prove an outage, add a second member for the same mock under the route key `<key>-down` with a simulation fault scenario (`scenarios[].overrides.conditions.error.status_code: 503`) rather than writing a separate failing mock. Read the script header for how to point the service at a failing dependency.
- A saved collection's normal run must pass with no special setup. Put checks that need a failing dependency (the `<key>-down` members) in a separate collection named `<collection> outage`, so they never run as part of the normal suite.
- Stop the simulation and the local service when you are done (`scripts/dev-sim.sh stop`, `scripts/dev-insurance.sh stop`); a leftover simulation holds port 4300 and breaks `--simulation` runs.
- Save API checks as Postman collections under `postman/collections/` rather than one-off curl commands, and run them with `postman collection run <collection> --simulation <file> --port 4300` to see which calls each dependency received.
