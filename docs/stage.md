# The stage playground org

> This text is LLM generated.

[cgwalters-forge-stage](https://github.com/cgwalters-forge-stage) is a
GitHub org where anything may be created, run and broken. Use it to test
GitHub Actions workflows end to end: gh-aw and agentic-job callers,
`/rebase`-style comment commands, triage agents that rerun jobs, rulesets,
merge queues and App permissions. None of that can be tried safely in
cgwalters-forge or upstream.

A GitHub App installed on the stage org can do most things there. Its
private key is `CGWALTERS_FORGE_STAGE_APP`, an organization secret visible
only to tracker, and its client ID is the `CGWALTERS_FORGE_STAGE_APP_CLIENT_ID` variable.
A tracker workflow mints an installation token for every
repository in the stage org with
[actions/create-github-app-token](https://github.com/actions/create-github-app-token#create-a-token-for-all-repositories-in-another-owners-installation)
(`owner: cgwalters-forge-stage`, no `repositories`). The token lasts an hour
and reaches only the stage org. `stage-token-check.yml` checks that minting
works.

`stage-scenario.yml` runs one scenario, `.github/stage/<name>.mjs`, with that
token, and only from main so scenario code changes only through review. A
scenario creates what it needs, provokes events, checks the results, writes
them to the job summary and cleans up. Its helpers in `.github/stage/lib.mjs`
refuse any API path outside the stage org. `smoke` pushes a branch to
board-test, opens a pull request, comments and cleans up. Add a scenario by
adding its file and its name to the workflow's `scenario` choices.

Rules:
- Only tracker workflows can read the key. Any tracker branch can, so the
  key is no better guarded than the stage org is worth: keep it to that org.
- Stage tokens never act on cgwalters-forge, upstream or any other org.
- Nothing in the stage org is durable. A test creates what it needs and may
  delete what it made.
