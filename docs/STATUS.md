# STATUS — Hiện Trạng Dự Án (Cửa Vào Đầu Phiên Cho AI)

## 0. Thông tin nhanh
- **Dự án:** `web_trungtamABC` — Website tuyển sinh & CMS Trung Tâm ABC
- **Chế độ hồ sơ:** Lite *(theo chuẩn Vibe Coding)*
- **Cập nhật lần cuối:** 2026-12-24 — `hhan-dev07` / Antigravity
- **Giai đoạn hiện tại:** `GĐ 3 xong TASK-013 -> Chờ duyệt dọn asset & QA trình duyệt`
- **Trạng thái tổng thể:** `IN_PROGRESS`

## 1. Đã hoàn thành (Nền tảng, GĐ 1 & Tách module GĐ 3)
- [x] Bộ tài liệu chuẩn `docs/`, `.gitignore`, làm sạch `README.md` (`TASK-001..003`)
- [x] Xóa hàm lặp `admin.page.js`, chuẩn hóa `NewsAPI`/`TeachersAPI`, SEO/OpenGraph, sửa bug Chatbox/LeadForm/Modal/Preview (`TASK-004..006`, `TASK-014`)
- [x] `TASK-007`: Đồng bộ đầy đủ `backend/schema.sql` từ Supabase Dashboard
- [x] `TASK-008` + `TASK-009` + sửa tràn ngang Mobile: `js/utils/dom.util.js`, XSS, event delegation, xóa DB trước Storage
- [x] `TASK-013`: Tách `home.page.js` (1.638 dòng) thành `js/data/home.data.js`, `js/modules/` (`lead`, `news`, `teachers`, `chatbox`) và `js/pages/home.page.js` (376 dòng)

## 2. Lộ trình tiếp theo
1. **GĐ 3 (Còn `TASK-016`):** Chủ dự án chốt xóa/giữ các file ảnh/video thừa & dung lượng lớn
2. **GĐ 2 (QA trên Edge):** Kiểm thử toàn luồng (`TASK-010..012`) trên `http://localhost:5500`
3. **GĐ 4:** Chốt & Phát hành GitHub Pages (`TASK-017`)

## 3. Vướng mắc / Rủi ro đang mở (Blockers)
- Nên gia cố thêm RLS trên `storage.objects` (`news-media` hiện chưa kiểm tra email admin & `aal2`) và hạn chế quyền gọi `get_system_stats()` với `anon`.
- Cần chủ dự án đổi mật khẩu Gmail từng xuất hiện trong lịch sử `README.md` (nếu repo từng public).

## 4. Bản đồ đọc nhanh cho phiên này
- Kế hoạch chi tiết: `docs/04_BREAKDOWN.md`
- Kiểm chứng thực tế: `docs/06_VERIFICATION.md`
- Thiết kế & Công cụ: `docs/03_DESIGN.md`, `docs/05_TOOLS.md`

## Nguồn và phạm vi
- **Nguồn gốc:** Bộ khung `Vibe Coding` (Lite Mode) và kế hoạch 4 giai đoạn chốt ngày 2026-12-24.
- **Phạm vi:** Tóm tắt hiện trạng dự án ≤50 dòng để đọc nhanh đầu phiên.
