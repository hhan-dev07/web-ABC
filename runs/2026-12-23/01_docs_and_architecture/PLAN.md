# PLAN — Khung tài liệu & kiến trúc Vite MPA (`web-ABC`)

- **Trạng thái:** `DRAFT` *(chờ HoangDang duyệt)*
- **Ngày:** 2026-12-23 | **Người chịu trách nhiệm:** HoangDang
- **Phạm vi đợt này (`TASK-000`):** Chỉ cập nhật tài liệu `docs/` theo kiến trúc đã chốt (**Vite MPA + Tailwind CSS build + `motion` + Supabase**; mở rộng `news_posts` + bảng `leads`; không dùng Rust). **Chưa sửa code hay tạo `package.json`.**

## 1. Luồng dữ liệu mục tiêu
- Public (`/` — 0 code admin): `index.html` → `src/public/*` → `NewsAPI.getPublic()` (ẩn `draft`, ưu tiên `is_featured`), `TeachersAPI.getAll()`, `LeadsAPI.submit()` → Supabase `leads` (nhận kết quả thật).
- Admin (`/admin` — MFA `aal2`): `admin.html` → `src/admin/*` → CRUD `news_posts` (`status`, `event_date`, `location`, `is_featured`), `teachers`, quản lý & xuất CSV `leads`, Storage WebP / Cloudinary (video), Backup JSON.
- Shared (`src/shared/`): `config/env.js` (`VITE_*`), `api/*`, `data/*`, `utils/*` (`escapeHtml`, `normalizeVNPhone`, `date`, `media-url`), `styles/main.css` (Tailwind build).

## 2. Lộ trình đầu việc
| Task | Mục tiêu | Phụ thuộc |
| --- | --- | --- |
| `TASK-000` | Cài kit + 19 skills, dựng & cập nhật bộ `docs/` theo kiến trúc Vite MPA (`DRAFT`) | — |
| `TASK-001` | Điền `backend/schema.sql` (`news_posts` +4 cột, `teachers`, `leads`, RLS `aal2`, Storage, RPC) | Xác nhận kiểu `id` trên Supabase |
| `TASK-002` | Khởi tạo Vite MPA, Tailwind CSS build, `motion`, tầng `src/shared/` | Duyệt `03_DESIGN.md` |
| `TASK-003` | Migrate `/` (`index.html` + `src/public/*`, animation, skeleton, SEO/OG, `leads`, bỏ inline/dead code) | `TASK-001`, `TASK-002` |
| `TASK-004` | Migrate `/admin` (`admin.html` + `src/admin/*`, sự kiện, Tab Leads + CSV, xóa preview trùng, `escapeHtml`) | `TASK-001`, `TASK-002` |
| `TASK-005` | Gỡ `js/**` legacy, đăng ký `Sources:`, chạy `npm run build` & kiểm chứng `AC-001`–`AC-009` | `TASK-003`, `TASK-004` |
| `TASK-006` | Đổi mật khẩu Gmail cũ, khóa Cloudinary preset, quyết định `video/videotestapp.zip` | — |

## 3. Tiêu chí đạt đợt cập nhật `docs/` (`TASK-000`)
- Đủ bộ `docs/` nhất quán 100% theo **Vite MPA + Tailwind build + `motion` + `news_posts` mở rộng + `leads`**.
- Không chứa mật khẩu plaintext; lệnh Vite/npm chưa cài ghi rõ là dự kiến.
- `python scripts/check_docs.py` và `python scripts/sync_agents.py --check` exit 0.
- Không sửa `index.html`, `admin.html`, `js/**`, `backend/schema.sql`, không tạo `package.json`.

## 4. Điểm cần HoangDang chốt trước `TASK-001`
- Xác nhận kiểu khóa chính `id` (`uuid` vs `bigint`/`serial`) của `news_posts` & `teachers`.
- Chốt giữ/xóa `HUONG-DAN-ADMIN.md`, `video/videotestapp.zip` và webhook Google Apps Script phụ.
