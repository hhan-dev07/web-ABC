# STATUS — Hiện Trạng Dự Án (Cửa Vào Đầu Phiên Cho AI)

> **Quy tắc:** Giữ file này ngắn gọn (**tối đa 40–50 dòng**). Đầu mỗi phiên, AI chỉ cần đọc `AGENTS.md` + file này để nắm hiện trạng.

## 0. Thông tin nhanh
- **Dự án:** `web-ABC` — Website tuyển sinh & CMS quản trị Trung Tâm ABC
- **Chế độ hồ sơ:** Lite *(gọn, không tạo `changes/` cho sửa nhỏ)*
- **Cập nhật lần cuối:** 2026-12-29T08:45+07:00 — HoangDang
- **Kiến trúc:** **Vite MPA** (`/` Public + `/admin` CMS tách bundle) + **Tailwind CSS v4** + **`motion` v12** + **Supabase** (`news_posts` mở rộng + `leads`), **không dùng Rust**
- **Giai đoạn hiện tại:** Đã triển khai **Tasks 1–5**, **Warm Academic Editorial**, cổng **`3001`**, **port Hall of Fame (`origin/huuan`)** và **port chuông thông báo / ghim GV / ảnh thật / `robots.txt` (`origin/huuandev`)** (`Đã triển khai, chưa xác minh`)
- **Trạng thái tổng thể:** `DRAFT` *(chỉ chuyển `APPROVED` khi HoangDang xác nhận)*

## 1. Đã hoàn thành gần nhất (chạy local sẵn sàng)
- [x] **Tasks 1–4:** Dựng Vite MPA, `src/shared/` (17 file), `src/public/` (9 file), `src/admin/` (8 file), `backend/schema.sql`, xóa legacy `js/`
- [x] **Task 5 (Local QA & Review):** `npm test` (`41/41 PASS`), `npm run build` (`784ms`, 2 bundle tách biệt, cổng `3001`), Playwright (`/` & `/admin.html`), sửa 3 P1 + P2, Motion UI, Warm Academic Editorial, port `origin/huuan` & `origin/huuandev`, `check_provenance.py` (`PASS — 0 lỗi`)
- [x] Báo cáo chi tiết: `runs/2026-12-23/02_vite_mpa_build/EXEC.md`

## 2. Việc tiếp theo (Task 6 — HoangDang tự thực hiện)
1. Chạy thử local: `npm run dev` → mở `http://localhost:3001/` và `http://localhost:3001/admin.html`
2. Rà `pg_policies` & chạy `backend/schema.sql` (`news_posts` +4 cột, `leads`, `top_students`, `announcements`, `teachers` +4 cột, `GRANT` + `NOTIFY pgrst`)
3. Đổi mật khẩu Gmail cũ, khóa restriction Cloudinary Upload Preset, xử lý `video/videotestapp.zip` (~81 MB)
4. Đổi `og:image` sang URL `https://` tuyệt đối & deploy `dist/` lên **Cloudflare Pages** / GitHub Pages

## 3. Vướng mắc / Lưu ý đang mở
- Supabase hiện chưa migrate 4 cột mới của `news_posts` (và cần kiểm tra cột `teachers` mới / `leads`) → trang `/` tự fallback dữ liệu mẫu (1 log HTTP `400` dự kiến từ `news_posts` trước khi chạy `schema.sql`)
- Chưa test end-to-end với DB thật: gửi lead hợp lệ, đăng nhập MFA `aal2` CRUD, mở file CSV trên Excel

## 4. Bản đồ đọc nhanh cho phiên này
- Mục lục đầy đủ: `docs/README.md`
- Bằng chứng thực thi: `runs/2026-12-23/02_vite_mpa_build/EXEC.md`, `docs/06_VERIFICATION.md`
- Kiến trúc & Lệnh chạy: `docs/03_DESIGN.md`, `docs/05_TOOLS.md`

## Nguồn và phạm vi
- **Nguồn gốc:** Kết quả triển khai, QA và Review độc lập ngày 2026-12-23 (`runs/2026-12-23/02_vite_mpa_build/`).
- **Phạm vi:** Tóm tắt hiện trạng ≤50 dòng cho đầu phiên; không thay thế 10 tài liệu đánh số.
