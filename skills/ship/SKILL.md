---
name: ship
description: Close out a verified piece of work - check the diff, run the real tests, update docs, commit in scope, and (only when the user asks) push, open a PR, or release. Use when asked to "ship", "commit", "release", "đóng gói", or at vibe coding steps 11 and 14.
---

# Ship: Verify → Commit → (Push/PR/Release if asked)

Self-contained. Needs only `git` (plus `gh` if a PR is wanted). Paths are relative to the repo root. Follow the rules in `AGENTS.md`: preserve the user's work, and don't grant yourself permission to push, merge, or deploy.

## 1. Check state
- `git status`, `git branch --show-current`, `git log --oneline -5`.
- On the default branch with a large change: suggest a new branch first.
- Unrelated changes the user is working on: **don't stage them**. Ask if it is unclear.

## 2. Review the diff
- `git diff` (and `git diff --staged`). Read the whole thing, not just the stat.
- Look for: secrets/.env, debug prints, leftover TODOs/placeholders, generated files, out-of-scope changes.
- Large diff or risky logic: run `code-review-skill` first.

## 3. Real tests
- Run test/lint/build per `docs/05_TOOLS.md`. Record the command and its result.
- **Fail → stop.** Report the error and switch to step 09 (debug). Never skip a test or edit an expectation to make it pass.
- No tests at all: say so clearly, and state what was checked by hand and how.

## 3b. Traceability
- Run `python scripts/check_provenance.py` (if the project has it). Fix every ERROR: add the `Sources:` header, register new files with `--add`, move code into a declared folder.
- A "nguồn đã đổi" WARN means a spec changed after the code was last reviewed: re-review the file, then `--ack`. Do not `--ack` without reading it.
- Run `python scripts/check_docs.py` (if the project has it): every change needs its record in `docs/changes/` per `rules/DOCS.md`.
- Never commit with `--no-verify`.

## 4. Update docs
- `docs/06_VERIFICATION.md`: real evidence.
- `docs/04_BREAKDOWN.md`, `07_WORK_LOG.md`: progress status. Use "Hoàn thành" (done) only once the owner has reviewed the result. Otherwise use "Đã triển khai, chưa xác minh" (implemented, not verified).
- `docs/09_AI_USAGE.md`: what the AI produced, who reviewed it, which checks ran.
- README / CHANGELOG if behavior or setup changed.

## 5. Commit (if the user asked for it)
- Stage the right files by name (`git add <file>`). Avoid `git add -A` when there are unrelated changes.
- Message: `<type>: <short description>` (feat, fix, refactor, docs, test, chore). The body explains *why*. Add one `Change: CHG-YYYYMMDD-NN` line per change record the commit carries.
- One commit per logical change. Don't amend a commit that has been pushed.

## 6. Push / PR / Release: only when asked explicitly
- Push: `git push -u origin <branch>`. Never force-push to a shared branch.
- PR: use the `pr` skill. The body states what changed, why, how it was tested, and what remains.
- Release/deploy: follow `docs/08_RELEASE.md`. Check again after deploying.

## 7. Report back
Keep it short: what changed, the main files, the commands you ran and their results, and anything not verified or still left.
