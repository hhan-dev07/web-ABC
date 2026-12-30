# Kiến trúc module Trang quản trị (`src/admin/`)

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Đặc tả module trang quản trị `/admin` (`admin.html`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-29T09:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Kế hoạch chuyển `js/pages/admin.page.js` (797 dòng) sang `src/admin/*` kèm quản lý sự kiện & Leads CRM (`TASK-004`, `DRAFT`) |

## 1. Danh sách module dự kiến (`src/admin/`)
| File | Yêu cầu | Trách nhiệm chính | API / Utils dùng |
| --- | --- | --- | --- |
| `main.js` | `FR-007`–`FR-012`, `FR-014`–`FR-016` | Entry của Vite cho `admin.html`; nạp `main.css`, chuyển 6 tab (**Bài viết & Sự kiện** / **Giáo viên** / **Bảng Vàng học sinh** / **Thông báo sự kiện** / **Leads đăng ký** / **Cài đặt Trang**), gắn listener & gọi `checkAuth()` | Các module `src/admin/*` |
| `auth-mfa.js` | `FR-007` | Kiểm tra session + AAL (`aal1` vs `aal2`), chuyển view `password` / `enroll` / `verify`, đăng nhập/đăng xuất | `AuthAPI` |
| `stats.js` | `FR-008`, `FR-014` | Gọi song song `NewsAPI.getSystemStats()`, `TeachersAPI.count()`, `StudentsAPI.count()` & `LeadsAPI.countNew()`; render thanh tiến độ Storage (1024 MB) / DB (500 MB) & badge số lead mới | `NewsAPI`, `TeachersAPI`, `StudentsAPI`, `LeadsAPI` |
| `news-events-manager.js` | `FR-009` | Form thêm/sửa/xóa/lọc `news_posts` đầy đủ: `category`, `status` (`draft` / `published` / `ended`), `event_date` (tùy chọn), `location` (tùy chọn), `is_featured` (ghim trang chủ); nén ảnh WebP (`maxWidth=1200, q=0.82`) hoặc upload video Cloudinary (progress bar); xóa file cũ khi thay thế | `NewsAPI`, `MediaAPI`, `escapeHtml`, `isVideoUrl`, `date.js` |
| `teacher-manager.js` | `FR-010` | Form thêm/sửa/xóa/lọc giáo viên (kèm `is_pinned`, `quote`, `highlights` có fallback nếu DB chưa migrate); nén ảnh WebP (`maxWidth=900, q=0.85`); xóa ảnh cũ khi thay thế | `TeachersAPI`, `MediaAPI`, `fallback-teachers.data.js`, `escapeHtml` |
| `student-manager.js` | `FR-014` | Form thêm/sửa/xóa/lọc học sinh thành tích cao (`top_students`); nén ảnh WebP (`maxWidth=900, q=0.85`) vào `students/`; xóa DB trước Storage & dọn ảnh mồ côi khi lỗi; báo banner nếu chưa migrate bảng | `StudentsAPI`, `MediaAPI`, `fallback-students.data.js`, `dom.js`, `media-url.js` |
| `announcement-manager.js` | `FR-015` | Form thêm/sửa/xóa/bật-tắt thông báo sự kiện (`announcements`); nén ảnh WebP (`maxWidth=1200, q=0.82`) vào `announcements/`; xóa DB trước Storage; báo banner nếu chưa migrate bảng | `AnnouncementsAPI`, `MediaAPI`, `dom.js`, `media-url.js` |
| `site-settings-manager.js` | `FR-016` | Giao diện **Cài đặt Trang** kiểu Facebook Page (4 sub-tab: Thông tin Trang & Hero, Chương trình học, Cơ sở & Cảm nhận, Hỏi-Đáp Chatbox); upload ảnh WebP vào `settings/`, khôi phục mặc định, báo banner nếu chưa migrate bảng | `SiteSettingsAPI`, `MediaAPI`, `site-settings.data.js`, `dom.js`, `media-url.js` |
| `leads-manager.js` | `FR-012` | *(Mới)* Hiển thị danh sách phụ huynh từ Supabase `leads`, lọc theo `status` (`all` / `new` / `contacted` / `enrolled`), cập nhật trạng thái & `note` chăm sóc, xóa bản ghi rác, **xuất CSV** (UTF-8 BOM cho Excel) | `LeadsAPI`, `escapeHtml`, `date.js` |
| `preview-modal.js` | `FR-009`, `FR-010` | Modal xem trước bài viết/sự kiện (gồm badge trạng thái, ngày/giờ, địa điểm) & hồ sơ giáo viên; quản lý `URL.createObjectURL` & `revokeObjectURL` sạch khi đóng | `parseYouTubeId`, `escapeHtml`, `date.js` |
| `backup.js` | `FR-011`, `FR-014`–`FR-016` | Gọi `NewsAPI.getAll()`, `TeachersAPI.getAll()`, `StudentsAPI.getAll()`, `AnnouncementsAPI.getAll(false)`, `LeadsAPI.getAll()`, `SiteSettingsAPI.getAll()`, xuất `backup-trungtam-abc-YYYY-MM-DD.json` | `NewsAPI`, `TeachersAPI`, `StudentsAPI`, `AnnouncementsAPI`, `LeadsAPI`, `SiteSettingsAPI` |

## 2. Luồng xác thực 2 lớp (MFA/TOTP)
```mermaid
flowchart TD
    START["Mở /admin -> checkAuth()"] --> S{"Có session?"}
    S -->|Không| LOGIN["View: password\n(Email + Mật khẩu)"]
    LOGIN --> S
    S -->|Có| AAL{"AAL level?"}
    AAL -->|aal2| DASH["Mở Dashboard\n(stats, news/events, teachers, leads)"]
    AAL -->|Khác aal2| FAC{"Có TOTP verified?"}
    FAC -->|Có| VERIFY["View: verify\n(Nhập OTP 6 số)"]
    FAC -->|Không| ENROLL["Hủy unverified cũ -> enrollTOTP()\nView: enroll (QR + secret)"]
    VERIFY --> DASH
    ENROLL --> DASH
```

## 3. Lỗi & trùng lặp sẽ xử lý ở `TASK-004`
- Xóa bản khai báo trùng của `openTeacherPreview`, `closeTeacherPreview`, `confirmSaveTeacherFromPreview` (hiện lặp ở dòng 674–730 và 736–797 của `admin.page.js`).
- Thoát ký tự HTML (`escapeHtml`) khi render mọi dữ liệu động (`title`, `summary`, `name`, `parent_name`, `note`, URL, `file_path`) để chặn XSS.
- Bỏ `onclick` / `onchange` inline trong `admin.html` và danh sách động (dùng event delegation qua `data-action`, `data-id`, `data-path`).
- Bỏ thẻ `<script src="https://cdn.tailwindcss.com">` và script CDN Supabase cũ; Vite nạp từ `src/admin/main.js`.

## Nguồn và phạm vi
- **Đặc tả gốc:** [../02_REQUIREMENTS.md](../02_REQUIREMENTS.md) (`FR-007`–`FR-012`), [../03_DESIGN.md](../03_DESIGN.md).
- **Căn cứ khảo sát:** `admin.html`, `js/pages/admin.page.js`, `js/api/*.js`.
- **Trạng thái:** `DRAFT`.
