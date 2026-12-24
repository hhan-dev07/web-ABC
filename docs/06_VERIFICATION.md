# Kiểm chứng và debug

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Kiểm chứng và debug |
| Created date | 2026-12-24 |
| Created by | hhan-dev07 |
| Last updated | 2026-12-24T12:15+07:00 |
| Updated by | Antigravity |
| Phạm vi | Ghi nhận bằng chứng kiểm tra thật sau khi sửa code |

## Danh sách kiểm chứng

### VERIFY-001 — Cú pháp JS, tham chiếu file & cấu trúc (Giai đoạn 0 + 1 + SEO)
- **Đầu việc liên quan:** `TASK-001` .. `TASK-006`, `TASK-014`
- **Ngày & môi trường:** 2026-12-24, Windows PowerShell, Node `v24.14.0`, Python `3.13.2`
- **Người thực hiện:** Antigravity (chờ `hhan-dev07` QA trên trình duyệt thật)

| Kiểm tra | Lệnh hoặc thao tác thật | Mong đợi | Quan sát thực tế | Kết quả |
| --- | --- | --- | --- | --- |
| Cú pháp toàn bộ file JS | `Get-ChildItem -Recurse js -Filter *.js \| ForEach-Object { node --check $_.FullName }` | Thoát mã 0 cho cả 7 file JS | 7/7 file (`auth.api.js`, `media.api.js`, `news.api.js`, `teachers.api.js`, `env.js`, `admin.page.js`, `home.page.js`) đều qua, exit code 0 | **Đạt** |
| Xóa hàm lặp trong `admin.page.js` | `Select-String -Path "js\pages\admin.page.js" -Pattern "function (open\|close\|confirmSave)TeacherPreview"` | Chỉ còn 1 định nghĩa mỗi hàm | `676: function openTeacherPreview()`, `718: function closeTeacherPreview()` (cùng `confirmSaveTeacherFromPreview()` tại dòng 729); giảm 60 dòng lặp | **Đạt** |
| Loại bỏ gọi DB trực tiếp ở `home.page.js` | `Select-String -Path "js\pages\home.page.js" -Pattern "supabaseClient\.from"` | 0 kết quả khớp | Không còn dòng nào khớp; `fetchNewsFromSupabase` gọi `NewsAPI.getAll()`, `fetchTeachersFromSupabase` gọi `TeachersAPI.getAll()` | **Đạt** |
| Tải trang & tài nguyên qua HTTP local | Chạy `python -m http.server 5589` và probe bằng `urllib.request.urlopen` | HTTP 200 cho tất cả file chính & ảnh SEO | Tất cả 9 đường dẫn (`index.html`, `admin.html`, `env.js`, `news.api.js`, `teachers.api.js`, `home.page.js`, `admin.page.js`, `images/logo.jpg`, `images/anh-bia.jpg`) trả về `200` | **Đạt** |
| Trạng thái Git & `.gitignore` | `git status -s` | `Vibe Coding/` không còn untracked | Chỉ liệt kê 6 file đã sửa (`.gitignore`, `README.md`, `admin.html`, `index.html`, `admin.page.js`, `home.page.js`) và thư mục mới `docs/` | **Đạt** |
| QA tương tác trên trình duyệt thật (Supabase + Google Sheets + MFA/OTP) | Mở `index.html` & `admin.html` trên Chrome (Desktop/Mobile) | Đạt `AC-001`..`AC-007` | Chưa chạy kiểm thử tương tác trình duyệt trong phiên này | **Chưa xác minh** |

### VERIFY-002 — Sửa các bug logic, DOM và CMS sau rà soát toàn bộ mã nguồn
- **Ngày & môi trường:** 2026-12-24, Windows PowerShell, Node `v24.14.0`, Python `3.13.2`
- **Phạm vi sửa:** `js/pages/home.page.js`, `js/pages/admin.page.js`, `admin.html`

| Kiểm tra | Lệnh hoặc thao tác thật | Mong đợi | Quan sát thực tế | Kết quả |
| --- | --- | --- | --- | --- |
| Cú pháp toàn bộ file JS sau sửa | `node --check` cho cả 7 file trong `js/` | Thoát mã 0 | 7/7 file đều hợp lệ, exit code 0 | **Đạt** |
| Cân bằng thẻ `<div>` HTML | Python `HTMLParser` kiểm tra `index.html` & `admin.html` | `unclosed_div=0`, `extra_close_div=0` | Cả `index.html` và `admin.html` đều `0 / 0` (đã hết 2 thẻ `</div>` dư ở `admin.html`) | **Đạt** |
| Phục vụ file qua HTTP local | `python -m http.server 5590` + `urllib.request` | HTTP 200 cho `index.html`, `admin.html` & 7 file JS | 9/9 file trả về HTTP `200` | **Đạt** |
| QA tương tác thực tế trên trình duyệt (Sheets, Video Modal, Preview, Upload) | Mở trình duyệt kiểm tra luồng thật | Đạt đầy đủ trên trình duyệt | Chưa chạy trên trình duyệt thật trong phiên này | **Chưa xác minh** |

### VERIFY-003 — Gia cố XSS, Event Delegation & Xử lý lỗi API (Giai đoạn 1: `TASK-008`, `TASK-009`)
- **Ngày & môi trường:** 2026-12-24, Windows PowerShell, Node `v24.14.0`, Python `3.13.2`
- **Phạm vi sửa:** `js/utils/dom.util.js`, `js/api/media.api.js`, `js/pages/home.page.js`, `js/pages/admin.page.js`, `index.html`, `admin.html`

| Kiểm tra | Lệnh hoặc thao tác thật | Mong đợi | Quan sát thực tế | Kết quả |
| --- | --- | --- | --- | --- |
| Cú pháp toàn bộ file JS | `node --check` cho cả 8 file trong `js/` | Thoát mã 0 | 8/8 file (gồm `dom.util.js`) đều qua, exit code 0 | **Đạt** |
| Unit test `escapeHtml` & `escapeAttrUrl` | Chạy kiểm tra chuỗi `<script>`, `'`, `&`, `javascript:`, `data:`, `blob:` qua Node `vm` | Chặn protocol nguy hiểm, escape đúng ký tự HTML | `dom.util.js unit assertions: ALL PASS` | **Đạt** |
| Loại bỏ `onclick` nối chuỗi ở vùng render động | `Select-String` tìm `deletePost`, `deleteTeacher`, `startEditPost`, `startEditTeacher`, `openNewsDetail`, `openTeacherDetail`, `handleChatAction` | 0 kết quả khớp | 0 kết quả; đã chuyển sang `data-*` + event delegation | **Đạt** |
| Phục vụ file qua HTTP local | `python -m http.server 5591` + `urllib.request` | HTTP 200 cho 10 tài nguyên (gồm `dom.util.js`) | 10/10 file trả về HTTP `200` | **Đạt** |
| QA trình duyệt thật | Kiểm tra render & thao tác với Supabase / Google Sheets / offline | Đạt trên trình duyệt | Chưa chạy QA trình duyệt trong phiên này | **Chưa xác minh** |

### VERIFY-004 — Sửa lỗi tràn ngang & lệch căn lề Mobile (`440x956` / `375px`)
- **Ngày & môi trường:** 2026-12-24, ảnh chụp lỗi thực tế từ Edge DevTools (`440x956`)
- **Phạm vi sửa:** `index.html`, `admin.html`, `js/pages/home.page.js`
- **Thay đổi:** Áp dụng `html, body { overflow-x: clip; max-width: 100%; }`, `overflow-x-clip w-full` cho tất cả các `<section>` / `<footer>`, `min-w-0` + `truncate` cho thanh `<header>` mobile, `px-3 sm:px-5` cho nút CTA Hero, `w-full max-w-full min-w-0` cho mọi carousel ngang.

| Kiểm tra | Lệnh hoặc thao tác thật | Mong đợi | Quan sát thực tế | Kết quả |
| --- | --- | --- | --- | --- |
| Cú pháp JS & cân bằng HTML | `node --check` 8 file JS + Python `HTMLParser` | Không lỗi cú pháp, `unclosed_div=0`, `extra_close_div=0` | 8/8 file JS đạt; `index.html` & `admin.html` đều `0 / 0` | **Đạt** |
| Kiểm tra hiển thị Mobile `440x956` trên Edge | Bấm `Ctrl + F5` trên Edge DevTools | Header đủ nút menu, tiêu đề căn giữa, không tràn ngang | Chờ người dùng tải lại trên Edge | **Chưa xác minh** |

### VERIFY-005 — Tách nhỏ `js/pages/home.page.js` thành module (`TASK-013`)
- **Ngày & môi trường:** 2026-12-24, Windows PowerShell, Node `v24.14.0`, Python `3.13.2`
- **Cấu trúc mới:** `js/data/home.data.js` (433 dòng), `js/modules/lead.module.js` (45 dòng), `js/modules/news.module.js` (202 dòng), `js/modules/teachers.module.js` (254 dòng), `js/modules/chatbox.module.js` (336 dòng), `js/pages/home.page.js` (376 dòng).

| Kiểm tra | Lệnh hoặc thao tác thật | Mong đợi | Quan sát thực tế | Kết quả |
| --- | --- | --- | --- | --- |
| Cú pháp toàn bộ JS | `node --check` cho cả 13 file trong `js/` | Thoát mã 0 | 13/13 file đều qua, exit code 0 | **Đạt** |
| Smoke test thứ tự nạp script toàn cục | Nạp 10 file của `index.html` theo đúng thứ tự trong Node `vm` | Không lỗi `ReferenceError` / trùng `const`/`let` | `Load order smoke check: ALL 10 SCRIPTS OK` | **Đạt** |
| Phục vụ file qua HTTP local | `python -m http.server 5594` + `urllib.request` | HTTP 200 cho `index.html`, `admin.html` & 13 file JS | 15/15 tài nguyên trả về HTTP `200` | **Đạt** |
| Kiểm tra trên Edge thật | Bấm `Ctrl + F5` tại `http://localhost:5500/index.html` | Hoạt động giống hệt bản cũ, 0 lỗi Console | Chờ người dùng kiểm tra | **Chưa xác minh** |

### VERIFY-006 — Thêm mục Học sinh thành tích cao (3 khối Tiểu học / THCS / THPT) & CMS Admin
- **Ngày & môi trường:** 2026-12-24, Windows PowerShell, Node `v24.14.0`, Python `3.13.2`
- **Phạm vi sửa:** `backend/schema.sql`, `js/api/students.api.js`, `js/data/home.data.js`, `js/modules/students.module.js`, `index.html`, `admin.html`, `js/pages/admin.page.js`

| Kiểm tra | Lệnh hoặc thao tác thật | Mong đợi | Quan sát thực tế | Kết quả |
| --- | --- | --- | --- | --- |
| Cú pháp toàn bộ JS | `node --check` cho cả 15 file trong `js/` | Thoát mã 0 | 15/15 file đều qua, exit code 0 | **Đạt** |
| Smoke test thứ tự nạp script `index.html` | Nạp 12 file trong Node `vm` | Không lỗi `ReferenceError` / trùng khai báo | `Load order smoke check: ALL 12 SCRIPTS OK` | **Đạt** |
| Cân bằng thẻ `<div>` HTML | Python `HTMLParser` cho `index.html` & `admin.html` | `0 / 0` | Cả hai file đều `unclosed_div=0, extra_close_div=0` | **Đạt** |
| Dọn listener trùng ở `admin.page.js` | `Select-String` tìm `posts-list` listener | Chỉ còn 1 listener | Duy nhất 1 dòng tại line 822 | **Đạt** |
| Chạy SQL tạo bảng `top_students` trên Supabase & test CRUD live | Dán mục 5 `backend/schema.sql` vào Supabase SQL Editor | Thêm/sửa/xóa ở `admin.html` hiện ra `index.html` | Chờ người dùng chạy SQL trên Supabase | **Chưa xác minh** |

## Kết luận
- **Đã đạt (cấp độ tĩnh & HTTP local):** Cú pháp JS sạch, cân bằng thẻ HTML, hết lặp hàm `admin.page.js`, `home.page.js` đi qua tầng API, đủ thẻ SEO/OpenGraph/Favicon, không còn mật khẩu trong `README.md`.
- **Chưa xác minh:** Render dữ liệu thật từ Supabase trên `index.html`, gửi SĐT từ Chatbox & `#lead-form` lên Google Sheets, thao tác xóa/preview media khi sửa bài ở `admin.html` (sẽ kiểm chứng ở Giai đoạn 3).

## Nguồn và phạm vi
- **Nguồn gốc:** Kết quả chạy lệnh trực tiếp trong phiên 2026-12-24.
- **Phạm vi:** Giai đoạn 0, Giai đoạn 1 và SEO cơ bản (`TASK-001`..`TASK-006`, `TASK-014`).
