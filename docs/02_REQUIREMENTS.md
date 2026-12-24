# Yêu cầu và tiêu chí nghiệm thu

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Yêu cầu và tiêu chí nghiệm thu |
| Created date | 2026-12-24 |
| Created by | hhan-dev07 |
| Last updated | 2026-12-24T12:10+07:00 |
| Updated by | Antigravity |
| Phạm vi | Yêu cầu chức năng, phi chức năng và ma trận truy vết |

## Yêu cầu chức năng

| Mã | Tên yêu cầu | Người dùng | Trạng thái hiện tại |
| --- | --- | --- | --- |
| **FR-001** | Trang chủ 7 khối & chuyển đổi 5 tab chương trình (+ 5 tab con năng khiếu) | Phụ huynh | Đã triển khai, chưa xác minh QA |
| **FR-002** | Hiển thị & lọc đội ngũ giáo viên theo nhóm (`chu-dep`, `van-hoa`, `nang-khieu`) qua `TeachersAPI` | Phụ huynh | Đang chuẩn hóa qua `TeachersAPI` |
| **FR-003** | Hiển thị & lọc tin tức (`all`, `su-kien`, `khai-giang`, `chia-se`), xem chi tiết ảnh/video/YouTube qua `NewsAPI` | Phụ huynh | Đang chuẩn hóa qua `NewsAPI` |
| **FR-004** | Chatbox FAQ (Thầy Minh) & Form đăng ký học: chuẩn hóa SĐT VN (`03/05/07/08/09`), gửi lead về Google Sheets | Phụ huynh | Đã triển khai, chưa xác minh QA |
| **FR-005** | Điều hướng tải App ABC Learning Hub theo thiết bị (Android / iOS / Desktop modal) | Phụ huynh | Đã triển khai, chưa xác minh QA |
| **FR-006** | Đăng nhập Admin 2 lớp (Email/Password + TOTP/Google Authenticator đạt `aal2`) | Admin | Đã triển khai, chưa xác minh QA |
| **FR-007** | CMS CRUD Tin tức & Giáo viên, Preview 2 bên, nén ảnh WebP & upload video Cloudinary | Admin | Đang sửa lỗi lặp hàm Preview |
| **FR-008** | Thống kê dung lượng DB/Storage (`get_system_stats`), sao lưu JSON và lưu vết `backend/schema.sql` | Admin | Backup xong; `schema.sql` để Giai đoạn 2 |
| **FR-009** | SEO cơ bản & OpenGraph (`meta description`, `og:title`, `og:description`, `og:image`, `favicon`) | Phụ huynh / Mạng XH | Sẽ bổ sung trong đợt này |

## Tiêu chí nghiệm thu (Acceptance Criteria)

| Mã | Điều kiện ban đầu | Thao tác | Kết quả mong đợi |
| --- | --- | --- | --- |
| **AC-001** | Mở `index.html` trên Desktop & Mobile | Chuyển 5 tab chương trình và 5 tab con năng khiếu | Nội dung, ảnh, lịch học & nút tư vấn đổi đúng, không tràn ngang |
| **AC-002** | Supabase có dữ liệu `teachers` | Lọc từng nhóm giáo viên | Gọi qua `TeachersAPI.getAll()`, sắp xếp đúng `sort_order`, ảnh fallback hoạt động |
| **AC-003** | Supabase có dữ liệu `news_posts` | Lọc chuyên mục & mở modal chi tiết | Gọi qua `NewsAPI.getAll()`, bài mới ở đầu, đóng modal dừng video đúng |
| **AC-004** | Mở Form đăng ký / Chatbox | Nhập SĐT sai rồi nhập SĐT đúng (`+84`, 9 số, 10 số) | SĐT sai báo lỗi rõ; SĐT đúng chuẩn hóa và gửi payload thành công |
| **AC-005** | Truy cập `admin.html` chưa đăng nhập | Đăng nhập email/password | Bắt buộc qua bước OTP 6 số (AAL2) mới vào được Dashboard |
| **AC-006** | Đã vào Dashboard Admin | Thêm/Sửa/Xóa bài viết & GV + mở Preview | Không lỗi console do lặp hàm; ảnh nén `.webp`; video lên Cloudinary có progress |
| **AC-007** | Kiểm tra repo & HTML head | Kiểm tra `README.md`, `.gitignore`, thẻ `<meta>` | Không còn mật khẩu trong repo; `index.html` đủ thẻ SEO/OpenGraph & favicon |

## Yêu cầu chất lượng
- **Bảo mật:** Không lưu bí mật/mật khẩu trong repo; giữ nguyên `.env` và `Vibe Coding/` trong `.gitignore`.
- **Kiến trúc:** `home.page.js` và `admin.page.js` cùng gọi dữ liệu qua `js/api/*.api.js`.
- **Tương thích:** Trình duyệt hiện đại trên Mobile (≥360px), Tablet, Desktop.

## Theo dõi liên kết
| Yêu cầu | Thiết kế liên quan | Đầu việc | File / hàm triển khai | Kiểm chứng |
| --- | --- | --- | --- | --- |
| FR-002 / AC-002 | `03_DESIGN.md` §3 | TASK-005 | `index.html`, `js/api/teachers.api.js`, `js/pages/home.page.js` (`fetchTeachersFromSupabase`) | `06_VERIFICATION.md` |
| FR-003 / AC-003 | `03_DESIGN.md` §3 | TASK-005 | `index.html`, `js/api/news.api.js`, `js/pages/home.page.js` (`fetchNewsFromSupabase`) | `06_VERIFICATION.md` |
| FR-007 / AC-006 | `03_DESIGN.md` §1 | TASK-004 | `js/pages/admin.page.js` (`openTeacherPreview`, `closeTeacherPreview`, `confirmSaveTeacherFromPreview`) | `06_VERIFICATION.md` |
| FR-009 / AC-007 | `03_DESIGN.md` §2 | TASK-014 | `index.html`, `admin.html` (`<head>`) | `06_VERIFICATION.md` |

## Nguồn và phạm vi
- **Nguồn gốc:** Bản doc đã duyệt `project_docs_draft.md` và mã nguồn hiện tại.
- **Phạm vi:** Chuẩn yêu cầu và tiêu chí nghiệm thu của `web_trungtamABC`.
