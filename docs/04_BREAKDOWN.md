# Breakdown và tiến độ

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Breakdown và tiến độ (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:46+07:00 |
| Updated by | HoangDang |
| Phạm vi | Lộ trình triển khai từ bộ `docs/` đến Vite MPA + Tailwind CSS + Motion + Supabase (`news_posts` mở rộng & `leads`) |

## Danh sách
| Mã | Đầu việc | Yêu cầu | Phụ thuộc | Trạng thái | Bằng chứng |
| --- | --- | --- | --- | --- | --- |
| TASK-000 | Cài bộ `Vibe Coding` (Lite), 19 skills, dựng bộ `docs/` chi tiết và cập nhật kiến trúc **Vite MPA + `news_posts` mở rộng + `leads`** | Quản trị dự án | — | Đã triển khai, chưa xác minh | `sync_agents.py --check` (0), `check_docs.py` (0); chờ HoangDang duyệt |
| TASK-001 | Điền `backend/schema.sql` (`news_posts` +4 cột, `teachers`, `leads`, RLS `aal2`, pre-flight `pg_policies`, Storage, RPC `get_system_stats` khóa `aal2`) và dọn `.gitignore` | NFR, FR-004, FR-006, FR-007–012 | Chưa chạy trên DB thật (cần xác nhận kiểu `id`) | Đã triển khai, chưa xác minh | File SQL đã qua `independent-reviewer`; chưa execute lên live Supabase |
| TASK-002 | Khởi tạo **Vite MPA** (`vite.config.js`, `package.json`), **Tailwind CSS v4**, **`motion`** và tầng dùng chung `src/shared/` (17 file) | FR-001–013, NFR | — | Đã triển khai, chưa xác minh | `npm test` (32/32 PASS), `npm run build` (1.08s, exit 0) |
| TASK-003 | Di chuyển & nâng cấp Trang chủ `/` (`index.html` + 9 module `src/public/*`: `motion`, skeleton, SEO/OG, favicon, badge sự kiện, Supabase `leads`, dừng video khi đóng modal, bỏ inline/dead code) | FR-001–006, FR-013 | TASK-002 | Đã triển khai, chưa xác minh | Playwright `/` PASS (0 JS error, chỉ 1 HTTP 400 dự kiến từ DB chưa migrate); xem `EXEC.md` |
| TASK-004 | Di chuyển & nâng cấp Trang quản trị `/admin` (`admin.html` + 8 module `src/admin/*`: bài viết/sự kiện, giáo viên, **Tab Leads + CSV an toàn formula**, xóa Storage sau DB, xóa preview trùng, `escapeHtml`, `listFactors` guard) | FR-007–012 | TASK-002 | Đã triển khai, chưa xác minh | Playwright `/admin.html` (0 error, 0 warning, `aal2` gate); chưa test đăng nhập thật |
| TASK-005 | Gỡ legacy `js/`, tạo `tests/*.test.js` (32 tests), đăng ký 42 file trong `docs/provenance.json`, kiểm chứng `npm run build` & cô lập bundle | AC-001–009 | TASK-003, TASK-004 | Đã triển khai, chưa xác minh | `check_provenance.py` (`PASS — 0 lỗi`), bundle `/` sạch code admin; chờ HoangDang nghiệm thu |
| TASK-006 | Bảo mật & deploy web thật: chạy `schema.sql` trên Supabase, đổi mật khẩu Gmail cũ (+ rà Git history), khóa Cloudinary Upload Preset, xử lý `video/videotestapp.zip`, đổi `og:image` sang URL `https://` tuyệt đối, deploy `dist/` | NFR | HoangDang duyệt Tasks 1–5 | Chưa bắt đầu | Chưa có |

*Trạng thái hợp lệ: Chưa bắt đầu → Đang làm → Đã triển khai, chưa xác minh → Hoàn thành. Chỉ chuyển `Hoàn thành` khi có bằng chứng và HoangDang duyệt.*

## Chi tiết các task ưu tiên tiếp theo
- **TASK-001 (`backend/schema.sql`):**
  - Mục tiêu: Có nguồn SQL duy nhất cho `news_posts` mở rộng, `teachers`, `leads`, RLS `aal2` (chặn `anon` đọc `leads`, chỉ cho `anon` `SELECT` `news_posts` có `status IN ('published', 'ended')`), Storage `news-media`, RPC `get_system_stats`.
  - Điều kiện trước: HoangDang xác nhận kiểu khóa chính `id` hiện hữu trên Supabase Dashboard.
- **TASK-002 (Vite MPA + `src/shared/`):**
  - Mục tiêu: Setup `vite.config.js` (2 entry `index.html`, `admin.html`), build Tailwind CSS tĩnh, cài `motion`, dựng `src/shared/{config,api,data,utils,styles}`.
  - Ngoài phạm vi: Chưa xóa `js/**` cũ cho tới khi `TASK-003` & `TASK-004` hoàn tất và kiểm chứng xong.

## Nguồn và phạm vi
- **Đặc tả gốc:** [02_REQUIREMENTS.md](02_REQUIREMENTS.md), [03_DESIGN.md](03_DESIGN.md).
- **Quyết định bổ sung:** Cập nhật lộ trình theo kiến trúc Vite MPA + `news_posts` mở rộng + `leads` ngày 2026-12-23.
