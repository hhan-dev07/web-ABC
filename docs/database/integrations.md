# Tích hợp dịch vụ bên ngoài

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Tài liệu tích hợp dịch vụ ngoài (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Danh sách dịch vụ bên thứ ba cho kiến trúc Vite MPA + Supabase (`DRAFT`) |

## Tổng hợp dịch vụ
| Dịch vụ | Vai trò | Cấu hình đặt ở (sau `TASK-002`) | Ghi chú an toàn & giới hạn |
| --- | --- | --- | --- |
| **Supabase** (`@supabase/supabase-js`) | Auth + MFA `aal2`, Postgres (`news_posts`, `teachers`, **`leads`**, RPC `get_system_stats`), Storage (`news-media`) | `.env` / biến `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | **Kho lưu trữ chính cho cả nội dung lẫn `leads`**. Chỉ dùng anon/publishable key phía client; **không bao giờ** đưa `service_role` key vào repo |
| **Cloudinary** | Upload & phân phối video tin tức/sự kiện (transform `/upload/f_auto,q_auto/`) | `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` | Unsigned upload preset giới hạn client ≤ **100 MB**; cần **khóa restriction** (định dạng video, kích thước, folder, allowed origins/referrer) trên Cloudinary Dashboard (`TASK-006`) |
| **Google Apps Script** *(Legacy / Tùy chọn)* | Trước đây nhận lead qua `POST` + `mode: 'no-cors'` | `GOOGLE_SCRIPT_URL` trong `home.page.js` (cũ) | **Ngừng làm luồng chính từ `TASK-003`** vì `no-cors` không trả về HTTP status/lỗi. Chờ HoangDang xác nhận bỏ hẳn hay giữ làm webhook phụ |
| **Google Play & App Store** | Link tải ứng dụng ABC Learning Hub | `APP_LINKS` trong `src/shared/config/env.js` | Tự mở theo OS (Android/iOS) hoặc mở modal chọn trên desktop |
| **Zalo** | Kênh nhắn tin tư vấn trực tiếp (`zalo.me/...`) | `ZALO_URL` trong `src/shared/config/env.js` | Dùng làm kênh liên hệ nhanh & dự phòng khi form gặp lỗi mạng |
| **YouTube / Google Drive** | Nhúng video trong bài viết / sự kiện | `src/shared/utils/media-url.js` | Chuyển URL sang dạng `/embed/...` hoặc `/file/d/.../preview` |

## Payload lưu lead vào Supabase (`leads`)
```json
{
  "parent_name": "Chị Lan",
  "parent_phone": "0901234567",
  "program": "Luyện chữ đẹp & Tiền Tiểu học",
  "source": "Form Đăng Ký Website"
}
```
*(Trường `status` mặc định `'new'` và `created_at` do Postgres tự sinh; `source` nhận `'Form Đăng Ký Website'` hoặc `'Chatbox Thầy Minh'`.)*

## Nguồn và phạm vi
- **Căn cứ khảo sát:** `js/config/env.js`, `js/api/media.api.js`, `js/pages/home.page.js`, `index.html`.
- **Quyết định đã chốt (2026-12-23):** Chuyển lưu lead chính sang bảng Supabase `leads` thay Google Apps Script `no-cors`.
- **Trạng thái:** `DRAFT`.
