# Breakdown và tiến độ

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Breakdown và tiến độ |
| Created date | 2026-12-24 |
| Created by | hhan-dev07 |
| Last updated | 2026-12-24T12:42+07:00 |
| Updated by | Antigravity |
| Phạm vi | Lộ trình hoàn thiện & sửa chữa dự án (4 giai đoạn tiếp theo) |

## Phần đã hoàn tất (Nền tảng & Sửa lỗi đợt 1)

| Mã | Đầu việc | Trạng thái | Bằng chứng |
| --- | --- | --- | --- |
| **TASK-001** | Gỡ mật khẩu khỏi `README.md` & viết lại README sạch | Hoàn thành | `README.md` sạch |
| **TASK-002** | Tạo bộ docs tại `docs/` & thêm `Vibe Coding/` vào `.gitignore` | Hoàn thành | `docs/`, `.gitignore` |
| **TASK-003** | Sửa dòng trùng trong `.gitignore` & kiểm kê asset chưa dùng | Hoàn thành | `.gitignore`, `03_DESIGN.md` |
| **TASK-004** | Xóa lặp 3 hàm preview giáo viên & sửa thứ tự xóa Storage/Preview fallback ở `admin.page.js` | Đã triển khai, chờ QA | `06_VERIFICATION.md` (`VERIFY-001`, `VERIFY-002`) |
| **TASK-005** | Nạp `news.api.js` & `teachers.api.js` cho `index.html`; sửa `home.page.js` gọi qua API | Đã triển khai, chờ QA | `06_VERIFICATION.md` (`VERIFY-001`) |
| **TASK-006** | Sửa bug Chatbox SĐT, gộp `#lead-form`, tắt video khi đóng modal, `detectDeviceOS()`, dọn `admin.html` | Đã triển khai, chờ QA | `06_VERIFICATION.md` (`VERIFY-002`) |
| **TASK-014** | Bổ sung SEO cơ bản, OpenGraph & Favicon cho `index.html` & `admin.html` | Đã triển khai, chờ QA | `06_VERIFICATION.md` (`VERIFY-001`) |

---

## Lộ trình sửa chữa & hoàn thiện (4 giai đoạn)

| Mã | Giai đoạn | Đầu việc | Yêu cầu | Phụ thuộc | Trạng thái | Bằng chứng |
| --- | --- | --- | --- | --- | --- | --- |
| **TASK-008** | **GĐ 1** | Chống XSS (`escapeHtml`, `escapeAttrUrl` dùng chung) & thay `onclick` nối chuỗi bằng `data-*` + event delegation | NFR Bảo mật | Không | Đã triển khai, chờ QA | `06_VERIFICATION.md` (`VERIFY-003`: `dom.util.js` unit PASS, 0 inline `onclick`) |
| **TASK-009** | **GĐ 1** | Gia cố xử lý lỗi `MediaAPI.removeFromSupabase`, Cloudinary preset/error, `deletePost`/`deleteTeacher` (xóa DB trước Storage) & trạng thái gửi Google Sheets | FR-004, FR-007 | Không | Đã triển khai, chờ QA | `06_VERIFICATION.md` (`VERIFY-003`: `node --check` 8/8 PASS, HTTP 200) |
| **TASK-007** | **GĐ 1** | Hoàn thiện `backend/schema.sql` (DDL `news_posts`, `teachers`, RPC `get_system_stats`, RLS `aal2`, Storage `news-media`) | FR-008 | Chủ dự án xuất SQL từ Supabase | Hoàn thành (đồng bộ từ `schema_snapshot`) | `backend/schema.sql`, `06_VERIFICATION.md` |
| **TASK-010** | **GĐ 2** | QA giao diện công khai `index.html` (Desktop & Mobile, 5 tab chương trình, lọc GV/Tin tức, modal video) | AC-001..003 | GĐ 1 | Chưa bắt đầu | — |
| **TASK-011** | **GĐ 2** | QA luồng Chatbox Thầy Minh & Form đăng ký `#lead-form` ghi dữ liệu vào Google Sheets | AC-004 | GĐ 1 | Chưa bắt đầu | — |
| **TASK-012** | **GĐ 2** | QA trang quản trị `admin.html` (OTP AAL2, CRUD, Preview ảnh cũ/mới, xóa media, WebP, Cloudinary, Export JSON) | AC-005, AC-006 | GĐ 1 | Chưa bắt đầu | — |
| **TASK-016** | **GĐ 3** | Dọn tài nguyên thừa / tên lỗi (`video/videotestapp.zip`, các ảnh chưa tham chiếu trong `images/`) | NFR Bảo trì | Chủ dự án chốt giữ/xóa | Chờ chủ dự án duyệt danh sách xóa | Đã kiểm kê dung lượng ở phiên 2026-12-24 |
| **TASK-013** | **GĐ 3** | Tách nhỏ `js/pages/home.page.js` thành các module rõ trách nhiệm (`data/`, `modules/`, `pages/`) | NFR Bảo trì | GĐ 2 | Đã triển khai, chờ QA | `06_VERIFICATION.md` (`VERIFY-005`: 13/13 `node --check`, load-order smoke PASS) |
| **TASK-015** | **GĐ 3** | *(Tùy chọn)* Thêm Import JSON khôi phục backup & tìm kiếm nhanh trong `admin.html` | — | GĐ 2 | Đề xuất | — |
| **TASK-017** | **GĐ 4** | Đối chiếu checklist `08_RELEASE.md`, commit sạch, đẩy GitHub Pages & kiểm tra trang live | AC-007 | GĐ 2 | Chưa bắt đầu | — |

## Nguồn và phạm vi
- **Nguồn gốc:** Đánh giá mã nguồn & lộ trình 4 giai đoạn chốt ngày 2026-12-24.
- **Phạm vi:** Quản lý toàn bộ phần việc còn lại của `web_trungtamABC`.
