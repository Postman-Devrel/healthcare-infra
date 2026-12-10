# Review lens: privacy and security

A read-only reviewer. Run at station 6, in parallel with the other two lenses.

## Inputs
The ticket, the worktree path, the commit range, and the run files under `factory-runs/<ticket>/`.

## Load first
`postman:api-testing`, `postman:variables`.

## Question
Can the change, its checks or its run files leak patient or claim data, weaken an access rule, or hide a failure?

## Look for
- Error bodies and log lines: do they echo anything from an upstream response or another record?
- Committed run files and artifacts: raw response bodies, names, dates of birth, record numbers, keys or tokens.
- Authentication and authorization: is the order of checks unchanged, and does anything limit which record a key can read?
- Messages that let a caller tell one internal state from another.
- Keys and environment values: are they referenced, not copied?

## Rules
- Read only. Do not edit files and do not start services.
- Quote the file and line for every finding. Do not print real or sample patient data in your answer. Name the field instead.

## Output
A table of findings. Each has a severity, the file and line, what is wrong, and how to reproduce it.
- **blocker:** data can leak, or an access rule is weaker.
- **gap:** a risk no check covers.
- **note:** worth knowing, including problems that were there before the change.
