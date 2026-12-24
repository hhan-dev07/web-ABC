---
name: qa
description: Test a web app, API, or CLI the way a user would, find bugs, fix them one at a time with a regression test, and write a QA report with real evidence. Use when asked to "qa", "test this", "find bugs", "test and fix", or when a feature is declared ready for testing (vibe coding steps 07 and 08).
---

# QA: Test → Fix → Verify

Self-contained: works with no external binaries. If the project uses [e2e](https://github.com/tester-army/e2e), prefer it for real-app checks (see "Using e2e"). Take commands from `docs/05_TOOLS.md` (paths are relative to the repo root). If a command is missing there, find it in the project (package.json, pyproject, Makefile) and record it.

## 0. Scope
- Target: URL, API endpoint, or CLI command. If none is given, use the changed area (`git diff --stat`).
- Tier: **Quick** (critical/high only), **Standard** (default, + medium), **Exhaustive** (+ low/cosmetic).
- Acceptance criteria: read the matching requirement in `docs/02_REQUIREMENTS.md`.
- If you cannot run the target (no server, no access), report it as a **blocker**. Never invent results.

## 1. Baseline
1. Run the existing tests/lint/build and record each exact command and its result.
2. Start the app. If the project has `e2e.config.ts`, run `npx e2e run` (the config can start the app). Otherwise, for a web app, use the available browser tool (built-in browser, Chrome, Playwright). With no browser tool, test over HTTP with `curl`.
3. Check the happy path of each acceptance criterion first.

## 2. Explore
For each page/endpoint/command, follow `references/issue-taxonomy.md`:
- Invalid input, empty input, boundary values, double submit, back/refresh, lost connection.
- Console errors and network errors (4xx/5xx).
- Basic accessibility: labels, keyboard navigation, contrast.
- Responsive layout (mobile 375px, desktop) if there is UI.

With e2e: `npx e2e explore '<goal and limits, e.g. explore checkout as a first-time buyer, stop before paying>'` drives the app and reports findings; confirm each finding yourself before filing it.

Record each issue: steps to reproduce, expected vs actual, severity, evidence (log, screenshot, response).

## 3. Triage
Sort by severity. Fix only issues within the selected tier. Mark everything else **deferred**. Also mark as deferred anything not fixable from source (third parties, infrastructure).

## 4. Fix loop (one issue at a time)
1. Reproduce. Find the root cause (see `systematic-debugging` if it is unclear).
2. Write a regression test that **fails** before the fix, where the project has a test framework. With e2e, write it as a `tests/*.e2e.ts` test and run it alone: `npx e2e run tests/<file>.e2e.ts`.
3. Make the smallest fix. Don't refactor at the same time.
4. Rerun the regression test and the related tests. Recheck it in the browser or CLI.
5. Commit only if the user has asked for commits (rules in `AGENTS.md`).

Stop and ask if a fix requires changing business rules, the schema, or a public API.

## 5. Report
- Use `templates/qa-report-template.md` (UI) or `templates/functional-report-template.md` (API/CLI).
- Record the evidence in `docs/06_VERIFICATION.md`: command → actual result.
- A finding counts as passing only if the command ran and its result was observed. Anything not run is listed under "Chưa xác minh" (not verified), with the reason.

## Using e2e (optional, per project)
AI-driven end-to-end tests for web (Playwright) and iOS/Android: an agent performs natural-language goals, and `expect` assertions decide pass/fail.
- **Requirements**: Node.js 24.8+ (or 22.22.3+). **On Windows, run inside WSL.** Mobile needs a simulator/emulator/device.
- **Setup** (only with the user's OK; it adds a devDependency and config): `npx e2e init`. It writes `e2e.config.ts`, example tests, registers `e2e mcp` in `.mcp.json`, and installs its own skill into `.agents/skills/e2e/` and `.claude/skills/e2e/`. Read that skill before writing or running e2e tests.
- **Model**: the user's own subscription (`npx e2e login`), API key via env var (e.g. `ANTHROPIC_API_KEY`), or a local model. Never write keys into docs or tests; use the runner's `credentials`/secrets.
- **Test shape**: one `agent.act('<atomic goal>')` followed by an `expect(...)`; use `screen` locators for known fields. An `agent.act` with no `expect` after it proves nothing.
- **Commands**: `npx e2e run` · `npx e2e run tests/x.e2e.ts:12 --headed` · `npx e2e run --last-failed` · `npx e2e explore '<goal>'` · `npx e2e mcp` (live app session for the agent).
- **Evidence**: `.e2e/report.json` (plus junit/markdown with `--reporter`); traces and artifacts under `.e2e/`. Quote the command and its result in `06_VERIFICATION.md`.
- Docs: https://e2e.tester.army/docs (index for agents: `/docs/llms.txt`).
