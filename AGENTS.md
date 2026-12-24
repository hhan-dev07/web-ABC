# AI Working Rules for This Project

## Language
- Always converse and explain logic to the user in natural Vietnamese (unless asked otherwise). Keep user-facing explanations ultra-concise, focused on data flow and business logic, not syntax.
- Rule files for AI (`AGENTS.md`, `rules/`, `skills/`): English.
- `PLAN.md` / `EXEC.md` and `docs/` (for the user to review): concise Vietnamese.
- Code, identifiers, code comments, commit messages: English.

## Before starting
- Read `README.md`, this file, `docs/STATUS.md` (if present — primary session snapshot), and any rule file near the code you are touching.
- Read only the relevant parts of `docs/01_DEFINE.md`, `02_REQUIREMENTS.md`, `03_DESIGN.md`, and the task in `04_BREAKDOWN.md` (bounded context — do not load unrelated history).
- `[cần điền]` placeholders are not confirmed requirements. State your assumptions; ask when missing information would change business behavior or the approach significantly.
- Truth lifecycle: any AI-generated spec/plan/note starts as `DRAFT` (never self-approve); passing tests is evidence (`EVIDENCE ≠ APPROVAL`), not human approval.
- Check Git status and existing changes; preserve the user's work.

## Search before creating
- Search for and read related code before editing.
- Before creating a file, component, service, function, or document, look for an existing equivalent.
- Reuse or extend what exists when it fits; if you must create something new, explain how it differs and why.
- Don't create a duplicate just because the first search found nothing. Don't use reuse as an excuse to force two different features into one piece of code.

## Tools and scope
- Use the tools, versions, and real commands in `docs/05_TOOLS.md`. Verify they exist in the current environment.
- Find files/text with search tools; read the relevant scope first and widen only as dependencies require.
- Make small, reviewable edits with file-editing tools.
- Verify with the appropriate build/lint/test; use a browser or screenshots when UI needs checking.
- Only use tools you actually have access to. Don't assume MCP, network, browser, or deploy rights.
- Don't add a library to replace something the project already does; when one is needed, state why and the impact.
- Don't read or print unrelated secrets. Use sample data in examples.

## Follow requirements and design
- Link every change to a requirement ID and a task.
- Follow the agreed architecture, business rules, and data flow.
- If the design conflicts with or fails a requirement, raise it and propose an update before expanding the change.
- Don't add features outside the scope.
- Follow the project's patterns; no renames, moves, or broad refactors unless needed.

## Traceability (docs before code)
- Settle the requirement in Markdown before writing code. To change behavior, change the spec first, then the code. AI-written code is never evidence that a requirement is met.
- Every code/config file starts with a `Sources:` line (first 15 lines) naming the existing `.md` file(s) it was built from, with the section or ID (e.g. `Sources: docs/02_REQUIREMENTS.md FR-003`). Never invent a source or use one generic source to cover unrelated functions.
- Register each new code file: `python scripts/check_provenance.py --add <file> --source "<doc.md>#<section>" --by <name>`. Never edit `docs/provenance.json` by hand; use `--move` after moving a file.
- When a spec changes, the tool warns "nguồn đã đổi" for every file built from it: re-review that file, then `--ack <file> --by <name> --note "..."`.
- Put code only in folders declared in the folder table of `docs/03_DESIGN.md`. A new folder means updating the design first.
- Every `docs/*.md` keeps section 0 (document info; update `Last updated` / `Updated by` when editing) and ends with "Nguồn và phạm vi". Distinguish original spec, added implementation decisions, and external sources.
- Keep the trace table in `02_REQUIREMENTS.md` current: requirement → design → task → file/function → check → evidence.
- Record AI use only in `docs/09_AI_USAGE.md` (one row per change, with its `CHG-…` ID). Attribute authorship by evidence, not by branch name or commit author.
- Never overwrite or hand-edit past results/evidence; a wrong run gets a new run. Imported work is recorded with its origin, not presented as a new result. Unmeasured numbers are written "chưa có".
- Run `python scripts/check_provenance.py` before finishing. The `pre-commit` hook runs it; never bypass with `--no-verify`.

## Change records
Full standard: `rules/DOCS.md`; templates in `docs/templates/`. Check `Chế độ hồ sơ` in `docs/STATUS.md` (default: **Lite**):
- **Lite Mode (default):** Do NOT spawn `docs/changes/` files for routine/small edits. Track features in `runs/YYYY-MM-DD/nn_task/` (`PLAN.md`/`EXEC.md`), summarize progress in `07_WORK_LOG.md` & `STATUS.md`, and keep the 10 numbered docs current. Use `decisions/` or `issues/` only when needed.
- **Audit Mode:** Every change gets a file in `docs/changes/YYYY-MM/YYYY-MM-DD/<type>-<name>.md` plus a row in that day's `README.md` in the same commit, and every commit carries `Change: CHG-YYYYMMDD-NN`.
- Whenever any record file is created under `changes/`, `issues/`, `decisions/`, or `audits/`: use English lowercase hyphenated names; keep settled records append-only (`## Cập nhật YYYY-MM-DD`); never edit `original/` material; set `Người chịu trách nhiệm` to a real person; never self-set status to `Đã duyệt`.
- Run `python scripts/check_docs.py` before committing (the `pre-commit` hook runs it).

## Verification and debugging
- After editing, review the diff and run checks proportional to the risk.
- For bugs, establish a reproduction and the root cause; verify the fix and anything it may affect.
- Never hide errors by disabling checks or changing expectations to match wrong results.
- Report a check as passing only after running it and observing the result.
- If something can't be run, state why, what remains unverified, and how to check it.
- Update `docs/06_VERIFICATION.md` with real evidence; never fabricate results.

## Finishing a task
- Report briefly: what changed, why, key files, checks run, results, and what remains.
- Update `docs/04_BREAKDOWN.md` and `07_WORK_LOG.md` when there is meaningful progress.
- Code written but not fully verified: status "Đã triển khai, chưa xác minh".
- Use status "Hoàn thành" only when acceptance criteria have evidence and the owner has reviewed the result.
- Update affected docs; don't create duplicate docs.
- Commit or deploy only within the scope the user assigned and per project rules.

## Vietnamese intent → skill mapping
Trigger the `vibe-coding` workflow and matching skills when the user writes (in Vietnamese):
- "làm theo quy trình / vibe coding / từng bước / module" → `vibe-coding` (14-step workflow in `docs/guides/`)
- "phỏng vấn kế hoạch / hỏi xoáy / grill me / phản biện ý tưởng" → `grill-with-docs` (steps 01, 04)
- "mô hình nghiệp vụ / thiết kế domain / định nghĩa thuật ngữ" → `domain-modeling` (step 02)
- "thiết kế module sâu / kiến trúc codebase" → `codebase-design` (steps 02, 10)
- "viết đặc tả yêu cầu / tạo spec / prd" → `requirements-writer` (step 01)
- "chia việc / bẻ nhỏ task / chia ticket" → `to-tickets` (step 03)
- "thiết kế csdl / database / tạo bảng / schema" → `database-design` (step 02)
- "dựng mockup / giao diện mẫu nhanh" → `ui-mockup` (step 02)
- "viết code sạch / gọn lại / refactor" → `clean-code` (steps 05, 10)
- "viết code đầy đủ / không viết tắt / không bỏ sót / không todo" → `full-output-enforcement` (step 05)
- "test / qa / kiểm thử luồng người dùng / viết test trước" → `qa`, `tdd-workflow` (steps 07, 08)
- "tìm bug / debug có hệ thống / truy tìm nguyên nhân gốc / tại sao bị lỗi" → `systematic-debugging` (step 09)
- "nghiệm thu / kiểm chứng trước khi chốt" → `verification-before-completion` (step 14)
- "commit code / release / đóng gói / ship" → `ship` (steps 11, 14)
- "viết tài liệu cho agent / doc chuẩn cho ai" → `writing-for-agents` (step 13)
- "nén ngữ cảnh / tránh tràn token" → `strategic-compact` (any step)
- "bàn giao phiên / handoff / chuyển sang phiên mới / tóm tắt để làm tiếp" → `handoff` (any step)
- "cộng tác cặp / senior pair / hỗ trợ dân data / đọc hiểu logic / tạo plan / ghi exec / cặp file md" → `senior-engineer-pair`

## The Plan-Exec pair
Every feature/module is tracked by a pair of Markdown files in a dated folder:
- Folder: `runs/YYYY-MM-DD/[nn]_[task_name]/` (e.g. `runs/2026-10-17/01_dealer_login/`).
- `PLAN.md`: written by the planning AI for the user to approve: logic, data flow, acceptance criteria.
- `EXEC.md`: written by the executing AI: files changed, real terminal test evidence (`PASS`), Definition of Done confirmation.

### High signal-to-noise
- Length: 30–50 lines per file max (skimmable in 60 seconds). No long prose.
- Bullets, arrow data flows (`A -> B -> C`), and short tables only. No theory.
