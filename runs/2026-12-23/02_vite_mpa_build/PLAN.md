# PLAN — Triển khai Local Vite MPA (`web-ABC`, Tasks 1–5)

- **Trạng thái:** `DRAFT` *(chờ HoangDang nghiệm thu sau khi chạy xong)*
- **Ngày:** 2026-12-23 | **Người chịu trách nhiệm:** HoangDang
- **Phạm vi:** Thực thi **Tasks 1–5** chạy local trên máy (`npm run dev` / `npm run build` / `npm run preview`). **Không đụng** live Supabase, Cloudinary dashboard, mật khẩu Gmail, `video/videotestapp.zip`, git commit/push/deploy (**Task 6** để HoangDang tự làm).

## 1. Phân chia Subagent độc lập
| Subagent | Quyền | Sở hữu |
| --- | --- | --- |
| `builder-shared` | Read/Write | Task 1 (`package.json`, `vite.config.js`, `.env.example`, `.env`, `.gitignore`, `src/shared/**`) + Task 3 (`backend/schema.sql`, `scripts/check_provenance.py`, `docs/03_DESIGN.md`) |
| `builder-public` | Read/Write | Task 2 (`index.html`, `src/public/**` — 9 module + `motion` + SEO/OG + skeleton + sự kiện + `leads`) |
| `builder-admin` | Read/Write | Task 4 (`admin.html`, `src/admin/**` — 8 module + bài viết/sự kiện + Tab Leads/CSV + fix duplicate preview) |
| `qa-tester` | Read/Write + MCP | Unit tests (`tests/*.test.js`), `npm test`, `npm run build` isolation check, Playwright live check (`/` & `/admin.html`, `reducedMotion`) |
| `independent-reviewer` | **Read-only** | Review bảo mật, XSS, RLS, ranh giới kiến trúc, code trùng/chết, `Sources:` & chấm `AC-001`–`AC-009` |

## 2. Luồng thực thi
`Phase 0 (Define)` → `Phase 1 (builder-shared)` → `Phase 2 (builder-public || builder-admin)` → `Phase 3 (Xóa js/ + provenance)` → `Phase 4 (qa-tester + independent-reviewer + fix loop nếu lỗi P0/P1)` → `Phase 5 (EXEC.md + docs/)`.

## 3. Tiêu chí nghiệm thu (Local)
- `npm test` (unit tests `tests/*.test.js`) đạt 100%.
- `npm run build` exit 0; `dist/` có `index.html`, `admin.html`, `images/`, `video/*.mp4` (không có `*.zip`); bundle `/` **không chứa** code `/admin`.
- Playwright: `/` và `/admin.html` 0 lỗi console, đủ `og:*`, tabs/filter/modal/chatbox/lead validation hoạt động, `prefers-reduced-motion` không lỗi, `/admin.html` khóa ở màn login.
- `python scripts/check_provenance.py`, `python scripts/check_docs.py`, `python scripts/sync_agents.py --check` đều exit 0.
- `independent-reviewer` không còn lỗi P0/P1 chưa xử lý.
