# Schema cơ sở dữ liệu Supabase

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Đặc tả schema Supabase (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Hợp đồng bảng `news_posts` (mở rộng), `teachers`, bảng mới `leads`, Storage `news-media`, RPC `get_system_stats` & RLS `aal2` (`DRAFT` — đối chiếu DB thật ở `TASK-001`) |

```mermaid
erDiagram
    news_posts {
        id PK "[uuid hoac bigint - can xac nhan]"
        text category "su-kien | khai-giang | chia-se"
        text title
        text summary
        text content
        text author
        text media_url "WebP Supabase | Video Cloudinary | YouTube | Drive"
        text file_path "Nullable: path trong bucket news-media"
        text status "MOI: draft | published | ended (default published)"
        timestamptz event_date "MOI: Nullable - ngay gio dien ra su kien"
        text location "MOI: Nullable - dia diem to chuc"
        boolean is_featured "MOI: default false - ghim trang chu"
        timestamptz created_at
    }

    teachers {
        id PK "[uuid hoac bigint - can xac nhan]"
        text category "chu-dep | van-hoa | nang-khieu"
        int sort_order "Tang dan (mac dinh 10)"
        text name
        text subject_label
        text badge
        text degree
        text summary
        text bio
        text image_url
        text file_path "Nullable: path trong bucket news-media"
        timestamptz created_at
    }

    leads {
        id PK "uuid (default gen_random_uuid())"
        text parent_name
        text parent_phone "Check dinh dang ^0[35789][0-9]{8}$"
        text program
        text source "Form Website | Chatbox Thay Minh"
        text status "new | contacted | enrolled (default new)"
        text note "Nullable - ghi chu cham soc"
        timestamptz created_at
    }
```

## 1. Bảng `news_posts` *(mở rộng thêm 4 cột — tương thích dữ liệu cũ)*
| Cột | Bắt buộc / Ghi chú | Nơi sử dụng |
| --- | --- | --- |
| `id` | Khóa chính (**cần xác nhận** `uuid` hay `bigint`/`serial`) | `NewsAPI.update/delete` |
| `category` | `'su-kien'`, `'khai-giang'`, `'chia-se'` | Lọc & thống kê phân loại |
| `title`, `summary`, `content` | Nội dung bài viết / sự kiện | Thẻ tin tức & modal chi tiết |
| `author` | Mặc định `'Ban Học Thuật ABC'` | Hiển thị tác giả |
| `media_url` | URL ảnh WebP, video Cloudinary, YouTube hoặc Google Drive | Render media & preview |
| `file_path` | Nullable; path trong bucket `news-media` | Xóa file cũ khi thay thế/xóa |
| **`status`** *(mới)* | `'draft'` \| `'published'` \| `'ended'`, mặc định `'published'` (để bài cũ vẫn hiện) | Ẩn bài nháp khỏi `/`; hiện badge *"Đã kết thúc"* |
| **`event_date`** *(mới)* | `timestamptz`, nullable | Ngày giờ diễn ra sự kiện / lịch khai giảng |
| **`location`** *(mới)* | `text`, nullable | Địa điểm tổ chức |
| **`is_featured`** *(mới)* | `boolean`, mặc định `false` | Ghim nổi bật lên đầu danh sách trên `/` |
| `created_at` | Thời điểm tạo (giảm dần) | Sắp xếp bài viết mới nhất |

## 2. Bảng `teachers` *(giữ nguyên hợp đồng hiện tại)*
| Cột | Bắt buộc / Ghi chú | Nơi sử dụng |
| --- | --- | --- |
| `id` | Khóa chính (**cần xác nhận** `uuid` hay `bigint`/`serial`) | `TeachersAPI.update/delete` |
| `category` | `'chu-dep'`, `'van-hoa'`, `'nang-khieu'` | Lọc nhóm & gán theme màu |
| `sort_order` | Số nguyên (sắp xếp tăng dần) | `order('sort_order', { ascending: true })` |
| `name`, `subject_label`, `badge`, `degree`, `summary`, `bio` | Thông tin hồ sơ | Card & modal chi tiết giáo viên |
| `image_url`, `file_path` | Ảnh chân dung WebP & path trên `news-media` (`teachers/`) | Hiển thị & xóa ảnh cũ |
| `created_at` | Thời điểm tạo (giảm dần khi trùng `sort_order`) | `TeachersAPI.getAll()` |

## 3. Bảng `leads` *(mới — thay `no-cors` Google Apps Script làm kho lead chính)*
| Cột | Bắt buộc / Ghi chú | Nơi sử dụng |
| --- | --- | --- |
| `id` | `uuid`, default `gen_random_uuid()` | Khóa chính |
| `parent_name` | `text`, not null (check độ dài hợp lý) | Form `/` & tab Leads `/admin` |
| `parent_phone` | `text`, not null, check `^0[35789][0-9]{8}$` | Chuẩn hóa trước khi gửi & chặn rác tại DB |
| `program` | `text`, default `'Đăng ký tư vấn'` | Chương trình phụ huynh quan tâm |
| `source` | `text` (`'Form Đăng Ký Website'` \| `'Chatbox Thầy Minh'`) | Theo dõi kênh chuyển đổi |
| `status` | `'new'` \| `'contacted'` \| `'enrolled'`, default `'new'` | Lọc & cập nhật trong `/admin` |
| `note` | `text`, nullable | Ghi chú tư vấn nội bộ |
| `created_at` | `timestamptz`, default `now()` | Sắp xếp mới nhất trước |

## 4. Storage bucket `news-media`
- Chứa ảnh đã nén WebP: `<category>/<timestamp>-<rand>.webp` (tin tức/sự kiện) và `teachers/<timestamp>-<rand>.webp` (giáo viên).
- **Quyền:** Public `SELECT`; `INSERT` / `UPDATE` / `DELETE` chỉ cho session đã xác thực MFA (`aal2`).

## 5. RPC `get_system_stats()`
Trường trả về mà `/admin` đang đọc: `storage_bytes`, `db_bytes`, `total_posts`, `su_kien_count`, `khai_giang_count`, `chia_se_count` *(có thể đọc thêm số lead `new` qua `LeadsAPI.countNew()` hoặc bổ sung sau)*.

## 6. Chính sách RLS bắt buộc (viết đầy đủ trong `backend/schema.sql` ở `TASK-001`)
| Bảng / Bucket | `anon` (công khai `/`) | `authenticated` + `aal2` (Admin `/admin`) |
| --- | --- | --- |
| `news_posts` | `SELECT` **chỉ** khi `status IN ('published', 'ended')` | Toàn quyền `SELECT` (gồm `draft`), `INSERT`, `UPDATE`, `DELETE` |
| `teachers` | `SELECT` | Toàn quyền CRUD |
| `leads` | **Chỉ `INSERT`** (check định dạng SĐT); **cấm `SELECT`/`UPDATE`/`DELETE`** | Toàn quyền `SELECT`, `UPDATE`, `DELETE` |
| Storage `news-media` | `SELECT` | `INSERT`, `UPDATE`, `DELETE` |

*Lưu ý: Điều kiện `aal2` phía Postgres: `(select auth.jwt()->>'aal') = 'aal2'`.*

## Nguồn và phạm vi
- **Căn cứ khảo sát:** `js/api/news.api.js`, `js/api/teachers.api.js`, `js/api/media.api.js`, `js/pages/admin.page.js`, `js/pages/home.page.js`.
- **Quyết định đã chốt (2026-12-23):** Mở rộng `news_posts` (+4 cột) và thêm bảng `leads` trên Supabase.
- **Chưa xác minh:** Kiểu `id` của bảng hiện tại (`uuid` hay `bigint`/`serial`) và nội dung SQL thật của `get_system_stats()`.
- **Trạng thái:** `DRAFT`.
