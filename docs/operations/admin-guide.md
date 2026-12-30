# Hướng dẫn vận hành CMS (`/admin`)

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Hướng dẫn quản trị CMS (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Hướng dẫn thao tác thực tế cho quản trị viên Trung Tâm ABC (bao gồm các trường sự kiện & tab Leads mới ở `TASK-004`, `DRAFT`) |

## 1. Đăng nhập & xác thực 2 lớp (MFA/TOTP)
1. Mở trang quản trị `/admin` (`admin.html`).
2. Nhập email và mật khẩu quản trị được cấp (không lưu mật khẩu trong Git hay tài liệu).
3. **Lần đầu thiết lập OTP:** Quét mã QR bằng Google Authenticator / Authy, nhập 6 số xác nhận để kích hoạt (`aal2`).
4. **Các lần đăng nhập sau:** Nhập mã OTP 6 chữ số mới nhất từ ứng dụng trên điện thoại.

## 2. Theo dõi dung lượng & số lead mới
- Thanh **Storage**: dung lượng bucket `news-media` (tham chiếu 1024 MB; chuyển vàng >65%, đỏ >85%).
- Thanh **Database**: dung lượng DB (tham chiếu 500 MB).
- Bộ đếm tổng số bài viết/sự kiện, số giáo viên, phân bổ theo 3 danh mục tin và **số lead trạng thái `new`** *(sau `TASK-004`)*.

## 3. Tab 1 — Quản lý Bài viết & Sự kiện (`news_posts`)
- Chọn danh mục: `Sự kiện` (`su-kien`), `Khai giảng` (`khai-giang`), `Chia sẻ` (`chia-se`).
- **Trạng thái hiển thị (`status`)** *(sau `TASK-004`)*:
  - `draft` (*Nháp*): chỉ hiện trong `/admin`, ẩn hoàn toàn khỏi trang chủ `/`.
  - `published` (*Đã xuất bản*): hiển thị công khai trên `/`.
  - `ended` (*Đã kết thúc*): vẫn hiển thị để lưu tư liệu, tự gắn badge *"Đã kết thúc"*.
- **Thông tin sự kiện** *(tùy chọn, sau `TASK-004`)*: nhập **`event_date`** (ngày giờ diễn ra), **`location`** (địa điểm) và tích **`is_featured`** để ghim nổi bật lên đầu trang chủ.
- **Đính kèm media:**
  - *Ảnh:* tự nén **WebP** (`maxWidth=1200`, `quality=0.82`) → Supabase Storage.
  - *Video (≤100 MB):* tải lên Cloudinary kèm thanh tiến độ `%`.
  - *Link ngoài:* dán link YouTube hoặc Google Drive.
- Bấm **Xem trước** để kiểm tra bố cục (gồm badge, ngày giờ, địa điểm) trước khi lưu/xuất bản. Khi thay ảnh/video hoặc xóa bài, file cũ trên Supabase Storage tự được xóa.

## 4. Tab 2 — Quản lý Đội ngũ Giáo viên (`teachers`)
- Điền nhóm (`chu-dep`, `van-hoa`, `nang-khieu`, `tro-giang`), thứ tự hiển thị (`sort_order` nhỏ lên trước), họ tên, bộ môn, nhãn, bằng cấp, tóm tắt, tiểu sử.
- Ảnh chân dung tự nén **WebP** (`maxWidth=900`, `quality=0.85`).
- Bấm **Xem trước** trước khi lưu; hỗ trợ sửa/xóa ngay trong danh sách.

## 5. Tab 3 — Quản lý Leads đăng ký học (`leads`) *(sau `TASK-004`)*
- Xem danh sách phụ huynh đăng ký mới nhất từ form `/` và chatbox "Thầy Minh".
- Lọc nhanh theo trạng thái: **Tất cả** / **Mới (`new`)** / **Đã gọi (`contacted`)** / **Đã nhập học (`enrolled`)**.
- Cập nhật trạng thái chăm sóc và lưu ghi chú nội bộ (`note`), hoặc xóa bản ghi spam.
- Bấm **Xuất CSV** để tải file `leads-trungtam-abc-YYYY-MM-DD.csv` (UTF-8 BOM, mở trực tiếp bằng Excel đúng tiếng Việt).

## 6. Sao lưu dữ liệu định kỳ
- Bấm **Xuất Backup JSON** để tải file `backup-trungtam-abc-YYYY-MM-DD.json` (gồm `news_posts`, `teachers`, và `leads` sau `TASK-004`).
- Khuyến nghị sao lưu trước mỗi đợt cập nhật lớn hoặc sửa schema trên Supabase.

## Nguồn và phạm vi
- **Căn cứ khảo sát:** `admin.html`, `js/pages/admin.page.js`, `js/api/auth.api.js`, `js/api/media.api.js`.
- **Quyết định bổ sung (2026-12-23):** Bổ sung quy trình dùng 4 cột mới của `news_posts` và Tab Quản lý Leads (`FR-009`, `FR-012`).
- **Trạng thái:** `DRAFT`.
