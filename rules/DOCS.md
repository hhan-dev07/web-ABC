# DOCS.md — Change Records and Documentation Standard

Sources: runs/2026-11-17/01_docs_standard/PLAN.md

The project's docs must answer, at any time:
1. What the system **currently** must do.
2. What **each change** was, who asked, who did it, who is accountable, when, and why.
3. How that change **was checked**.
4. From any line of code, **which decision and which day** it came from.

Applies to every person and AI agent in the project. Business rules in the project's own docs win over this file; for how to record work, this file wins over old habits.

Field names, status labels and section titles stay in Vietnamese exactly as written here: templates and `scripts/check_docs.py` match them literally.

## 0. Documentation modes (Lite vs Audit)

Check `docs/STATUS.md` (`Chế độ hồ sơ`) to know which mode the project uses. Default is **Lite** unless the project explicitly enables **Audit**.

| Mode | Best for | Required records | `changes/` & `Change:` trailer |
| --- | --- | --- | --- |
| **Lite** *(default)* | Personal projects, coursework, MVPs, small teams | 10 numbered kit docs (`00_MINDMAP.md` … `09_AI_USAGE.md`) + `STATUS.md` + `runs/YYYY-MM-DD/nn_task/` (`PLAN.md`/`EXEC.md`) | **Not required** for small edits; log progress in `07_WORK_LOG.md` & `STATUS.md`. Create `decisions/` or `issues/` only for major decisions or external bug lists. |
| **Audit** | Enterprise / multi-person / strict-audit projects | Full standard below (sections 1–12) | **Required** for every change (`changes/YYYY-MM/YYYY-MM-DD/<type>-<name>.md`, day `README.md`, `Change: CHG-YYYYMMDD-NN` in commits). Recommend `--commits` in CI. |

In both modes:
- Core code traceability (`Sources:` header + `scripts/check_provenance.py` + `pre-commit` hook) still applies.
- Any record file actually created under `changes/`, `issues/`, `decisions/`, or `audits/` must follow sections 2–8 so `scripts/check_docs.py` passes.

## 1. Where things live

Records live inside the project docs root, default `docs/` (`[cần điền]` if the project keeps docs elsewhere; pass `--docs <dir>` to the check script).

```
docs/
├── 00_MINDMAP.md … 09_AI_USAGE.md   Living docs (kit templates, section 0 header)
├── templates/                        Templates for records (this standard)
├── changes/YYYY-MM/YYYY-MM-DD/       One file per change + README.md for the day
├── issues/YYYY-MM/YYYY-MM-DD-<name>/ Intake from other people: original/ + intake, assessment, proposal, evidence
├── decisions/YYYY-MM/YYYY-MM-DD-<name>.md
├── audits/YYYY-MM/YYYY-MM-DD-<name>/
└── reference/                        Source material kept verbatim (optional)
```

| Group | Folders | How to write |
| --- | --- | --- |
| Living | the numbered kit docs, any topic doc the project adds | Edit in place so it is always current. Each edit still needs a `changes/` file |
| Record | `changes`, `issues`, `decisions`, `audits` | Append only once settled (section 8) |
| Reference | `reference`, `issues/*/original/` | Keep verbatim, never edit |

Relation to the rest of the kit:
- `runs/YYYY-MM-DD/nn_task/PLAN.md` + `EXEC.md` stay the working pair for one feature. A change file links to them in `Nguồn`/`Liên quan` and may say "see EXEC.md" for long evidence instead of copying it.
- `07_WORK_LOG.md` is the session log and hand-over; it lists the `CHG-…` IDs done that session, it does not replace change files.
- `09_AI_USAGE.md` stays the single place for AI use (AGENTS.md rule). A record names the AI tool only in `Người thực hiện`; add one row to `09_AI_USAGE.md` per change with its `CHG-…` ID.
- Code files still carry `Sources:` and are registered by `check_provenance.py`; a change file may be a code file's source.

## 2. Naming

- Files and folders under the record folders: **English, lowercase, no accents, hyphens**. Example: `fix-login-redirect.md`.
- No leading numbers (`01-`, `a-`). Numbers appear only in dates (`YYYY-MM`, `YYYY-MM-DD`) and ADR IDs (`ADR-NNN-<name>.md`). The kit's own `NN_NAME.md` living docs are the one exception.
- Content: Vietnamese (per AGENTS.md). Code identifiers, commands and paths stay as-is.
- No `final`, `new`, `v2`, `ban-cuoi` in names. A replacement is a new file; the old one gets status `Lỗi thời`.
- Kept with original names: anything under `original/` and `reference/`.
- `UPPER` names allowed only for `README.md` and `INDEX.md`.

| Folder | Pattern | Example |
| --- | --- | --- |
| `changes/` | `YYYY-MM/YYYY-MM-DD/<type>-<name>.md` | `changes/2026-01/2026-01-15/fix-login-redirect.md` |
| `issues/` | `YYYY-MM/YYYY-MM-DD-<name>/` | `issues/2026-01/2026-01-15-tester-feedback/` |
| `decisions/` | `YYYY-MM/YYYY-MM-DD-<name>.md` | `decisions/2026-01/2026-01-15-refund-policy.md` |
| `audits/` | `YYYY-MM/YYYY-MM-DD-<name>/` | `audits/2026-01/2026-01-15-security/` |

`<type>` in a change file name is one of: `fix`, `feat`, `docs`, `refactor`, `test`, `deploy`, `plan`, `review`, `chore`, `governance`.

## 3. Header block (records)

Every file under `changes/`, `issues/` (except `original/`), `decisions/`, `audits/` starts with `## Thông tin tài liệu` and this table, in this order. Not needed for a day `README.md`, `INDEX.md`, `templates/`, `original/`, `reference/`. Living kit docs keep their section 0 instead.

| Field | What to write |
| --- | --- |
| Mã | ID (section 7) |
| Loại | `fix` `feat` `docs` `refactor` `test` `deploy` `plan` `review` `chore` `governance` `issue` `decision` `audit` |
| Trạng thái | Section 4 |
| Người yêu cầu | Who wants it (Git name) |
| Người chịu trách nhiệm | **One real person** who approves and owns the result. Never an AI |
| Người thực hiện | Person or AI. AI writes `<tool> (<model>), theo yêu cầu của <Git name>` |
| Ngày tạo | ISO 8601 with offset, `YYYY-MM-DDTHH:MM±HH:MM` |
| Ghi nhận Git đầu tiên | `time ; committer ; commit`, or `Chưa commit` |
| Cập nhật lần cuối | `time ; person` |
| Nguồn | Why this exists: `ISS-…`, `DEC-…`, `AUD-…`, a `runs/…/PLAN.md`, or `Tự đề xuất` |
| Liên quan | Links to previous/next change, affected living docs, or `Không có` |

Write people by their Git name (`git config user.name`) so records match commit history.

## 4. Status lifecycle

| Trạng thái | Meaning |
| --- | --- |
| Nháp | Being written, not a basis for work |
| Chờ duyệt | Done writing, waiting for the accountable person |
| Đã duyệt | Allowed to proceed |
| Đã làm, chưa commit | Changed locally |
| Đã làm, chưa deploy | Committed (say whether pushed) |
| Đã deploy | Running in the real environment; write the release tag |
| Không làm | Rejected; write why |
| Lỗi thời | Replaced; write `Thay bằng: <link>` |

Not every record passes every state. A small fix clearly assigned in chat may go straight from `Nháp` to `Đã làm…`.

## 5. `changes/` — one file per change

1. **Every change gets a file**, even one line of code, a typo, one config line. A small fix gets a short file, not no file.
2. Several small edits with **one purpose on one day** share one file.
3. Work over several days: a new file each day in that day's folder; `Liên quan` links the days.
4. Each day folder has a `README.md` listing that day's changes **by time**, one row per file.
5. Editing a living doc is a change too.
6. The change file is created **in the same commit** as the change it describes.

Body after the header: `Bối cảnh`, `Quyết định của người làm` (decision, rejected option, reason), `Đã thay đổi` (files, lines if useful), `Kiểm chứng` (command or action → real result), `Chưa làm / rủi ro` (write `Không có` only if true). `Kế hoạch` only for type `plan`; `Deploy` (command, tag, rollback) only for type `deploy`.

Templates: `docs/templates/change-entry.md`, `day-readme.md`.

## 6. `issues/` — intake from other people

Each report, bug list, feedback message or screenshot received from a teammate or user becomes **one case folder** (a case may hold many items):

```
issues/INDEX.md
issues/YYYY-MM/YYYY-MM-DD-<name>/original/  intake.md  assessment.md  proposal.md  evidence.md
```

Read order is fixed: `original/` → `intake` → `assessment` → `proposal` → `evidence`. Which files exist tells the stage.

| File | Content |
| --- | --- |
| `original/` | Everything received, **verbatim**. Never edited, not even typos. Chat messages go into `.txt` |
| `intake.md` | Sender, date, channel, number of items |
| `assessment.md` | Per item: verbatim quote, verdict, evidence in code (`file:line`, commit checked), severity |
| `proposal.md` | Per real bug: smallest fix, files touched, how to check; approval table ✔/✘ at the end |
| `evidence.md` | Per fixed item: link to its `changes/` file, commit, check result, deployed or not |

Verdict is exactly one of: **Lỗi thật**, **Không phải lỗi**, **Trùng với ISS-…**, **Cần thêm thông tin**. Corrections to the original go in `assessment.md`. Every fixed item in `evidence.md` points to a `changes/` file. `INDEX.md` has one row per case: ID, date, sender, item count, status.

Templates: `issue-intake.md`, `issue-assessment.md`, `issue-proposal.md`, `issue-evidence.md`; decisions use `decision.md`.

## 7. IDs

| ID | For | Pattern |
| --- | --- | --- |
| `CHG` | One change | `CHG-YYYYMMDD-NN` |
| `ISS` | One intake case | `ISS-YYYYMMDD-NN` |
| `DEC` | One business decision | `DEC-YYYYMMDD-NN` |
| `AUD` | One audit | `AUD-YYYYMMDD-NN` |
| `ADR` | Architecture decision | `ADR-NNN` |

`NN` counts within the day from `01`. IDs live **inside** files, never in file names, and never change, even when a file moves. Sub-items use a suffix: `ISS-20260115-01#3`. The `CHG` prefix is configurable per project (`[cần điền]` if not `CHG`; pass `--prefix <X>` to the check script).

## 8. Append, don't rewrite

For `changes/`, `issues/`, `decisions/`, `audits/`:
- Edit freely until the status reaches `Đã làm…` and it is committed.
- After that, only **append** `## Cập nhật YYYY-MM-DD` at the end: who updated and why.
- Never delete a record. A wrong one gets `Không làm` or `Lỗi thời` with the reason.

## 9. Code → docs trace

1. Commit message has a trailer line, one per change ID: `Change: CHG-20260115-03`. `git log --grep CHG-20260115-03` lists every commit of that change; `git blame` → commit → `Change:` → change file.
2. The change file lists the commit, changed files and source (`ISS`/`DEC`/`PLAN.md`): from change down to code and up to the decision.
3. Optional per-project: a module-level `History` table or a monthly `CHANGELOG.md` row per change (`[cần điền]` if the project wants it).

## 10. Roles

| Role | Who may hold it | Duty |
| --- | --- | --- |
| Người yêu cầu | Person | States the need |
| Người chịu trách nhiệm | **Person only** | Approves plans/proposals, accepts the result, answers for mistakes |
| Người thực hiện | Person or AI | Does the work and records it to this standard |
| Người review | Person, or an AI **other than** the one that did the work | Checks independently, records how and the result |

## 11. Rules for AI agents

1. Read AGENTS.md and this file before recording work.
2. Every change: create or update a file in `changes/<month>/<today>/` and its row in that day's `README.md`, **in the same commit**.
3. The commit message has `Change: <ID>` for each change it carries.
4. Never set `Người chịu trách nhiệm` to an AI. Never set a status to `Đã duyệt` yourself.
5. Don't start a `plan` record or a case with `proposal.md` until it is `Đã duyệt`, unless the accountable person says so in chat; then quote their exact words in `Quyết định của người làm`.
6. Never edit `original/` or `reference/`. Never rewrite a settled record; append `## Cập nhật YYYY-MM-DD`.
7. Stage only your own files; no `git add -A` over other people's or agents' work.
8. Renaming or moving a file: fix every link to it in the same commit.
9. Write "Đã xác minh" only after actually running the check. Read-only review is "Đọc code, chưa chạy".
10. Run `python scripts/check_docs.py` before committing (the pre-commit hook runs it).

## 12. Automatic check

`python scripts/check_docs.py [--docs DIR] [--prefix CHG] [--commits RANGE]` reports:

| # | Check | Scope |
| --- | --- | --- |
| 1 | Relative link to a missing file | Every `.md` under the docs root, except `templates/`, `original/`, `reference/` |
| 2 | Wrong name (section 2) | Record folders |
| 3 | Missing header block or field | Record files (section 3) |
| 4 | Duplicate `CHG`/`ISS`/`DEC`/`AUD` ID across case folders | Records |
| 5 | Commit touching files outside the docs root without `Change:`, or an ID not found in `changes/` | Only with `--commits` (for CI; apply from the day the project adopts this standard) |
| 6 | File in `original/` modified after its first commit | `issues/*/original/` |
| 7 | Day folder without `README.md`, or `README.md` missing a row for a file | `changes/` |
| 8 | `Người chịu trách nhiệm` names an AI | Record files |

## 13. Changing this standard

A change to this file is a `governance` change in `changes/`, approved by the accountable person.
