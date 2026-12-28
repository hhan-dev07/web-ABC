# TRUNG TÂM ABC — Website Tuyển Sinh & Quản Trị Nội Dung (`web_trungtamABC`)

Website giới thiệu chương trình đào tạo, bảng vàng học viên, đội ngũ giáo viên, tin tức/sự kiện và thông báo sắp diễn ra của **Trung Tâm ABC** (*Dạy Thành Tâm - Học Thành Tài*), kèm hệ thống quản trị nội dung (CMS) tích hợp **Supabase** + **Cloudinary** + **Google Sheets**.

> [!IMPORTANT]
> Không lưu mật khẩu hay khóa bí mật trong tài liệu công khai. File `.env` đã được khai báo trong `.gitignore`.

---

## 1. Cấu trúc thư mục

```text
web_trungtamABC/
│
├── index.html
├── admin.html
├── teacher.html
├── news.html
├── README.md
├── HUONG-DAN-ADMIN.md
├── .gitignore
│
├── backend/![alt text](image.png)
│   └── schema.sql
│
├── js/
│   ├── config/
│   │   └── env.js
│   │
│   ├── utils/
│   │   └── dom.util.js
│   │
│   ├── api/
│   │   ├── auth.api.js
│   │   ├── media.api.js
│   │   ├── news.api.js
│   │   ├── teachers.api.js
│   │   ├── students.api.js
│   │   └── announcements.api.js
│   │
│   ├── data/
│   │   └── home.data.js
│   │
│   ├── modules/
│   │   ├── announcements.module.js
│   │   ├── students.module.js
│   │   ├── teachers.module.js
│   │   ├── news.module.js
│   │   ├── chatbox.module.js
│   │   └── lead.module.js
│   │
│   └── pages/
│       ├── home.page.js
│       ├── admin.page.js
│       ├── teacher.page.js
│       └── news.page.js
│
├── images/
│   └── (logo.jpg, trong-dong.jpg, THCS.jpg, ảnh chương trình, CSVC, sự kiện...)
│
├── video/
│   └── (ao-thuat.mp4, video-vuinhon.mp4...)
│
└── docs/
    ├── STATUS.md
    ├── 00_MINDMAP.md
    ├── 01_DEFINE.md
    ├── 02_REQUIREMENTS.md
    ├── 03_DESIGN.md
    ├── 04_BREAKDOWN.md
    ├── 05_TOOLS.md
    ├── 06_VERIFICATION.md
    ├── 07_WORK_LOG.md
    ├── 08_RELEASE.md
    └── 09_AI_USAGE.md
```

### Chức năng từng thư mục & tệp

#### A. Thư mục gốc (`web_trungtamABC/`)

| Tệp | Chức năng |
| :--- | :--- |
| `index.html` | Trang chủ công khai (Hero Trống Đồng, Bảng vàng, Chương trình, Giáo viên, Tin tức, Form ĐK, Chuông thông báo, Sổ Vàng & Chatbox) |
| `admin.html` | Trang quản trị CMS bảo mật OTP 2 lớp gồm 4 tab: Tin tức, Giáo viên, Học sinh thành tích, Thông báo sự kiện |
| `teacher.html` | Trang hồ sơ Profile riêng cho từng giáo viên (`teacher.html?id=gv-db-...`) |
| `news.html` | Trang đọc chi tiết từng bài Tin tức & Sự kiện (`news.html?id=db-...`) |
| `README.md` | Tổng quan dự án, cấu trúc thư mục & hướng dẫn chạy cục bộ |
| `HUONG-DAN-ADMIN.md` | Hướng dẫn vận hành Supabase, phân quyền RLS/MFA & quy trình quản trị |
| `.gitignore` | Danh sách tệp/thư mục loại trừ khi đẩy lên Git (`.env`, video lớn, `Vibe Coding/`...) |

#### B. Cơ sở dữ liệu (`backend/`)

| Tệp | Chức năng |
| :--- | :--- |
| `backend/schema.sql` | Toàn bộ SQL tạo bảng (`news_posts`, `teachers`, `top_students`, `announcements`), chính sách bảo mật RLS/MFA, hàm RPC thống kê & lệnh seed dữ liệu |

#### C. Mã nguồn JavaScript (`js/`)

| Thư mục con | Tệp | Chức năng |
| :--- | :--- | :--- |
| `js/config/` | `env.js` | Khởi tạo Supabase client & cấu hình tải video lên Cloudinary |
| `js/utils/` | `dom.util.js` | Làm sạch HTML/URL (`escapeHtml`, `escapeAttrUrl`) chống XSS dùng chung |
| `js/api/` | `auth.api.js` | Đăng nhập Email/Password, kiểm tra & xác thực MFA/OTP (`aal2`), đăng xuất |
| | `media.api.js` | Nén ảnh WebP lưu Supabase Storage, xóa ảnh cũ & tải video lên Cloudinary |
| | `news.api.js` | CRUD bảng `news_posts` và gọi RPC `get_system_stats()` |
| | `teachers.api.js` | CRUD bảng `teachers` (ưu tiên sắp xếp giáo viên ghim `is_pinned`) |
| | `students.api.js` | CRUD bảng `top_students` (Bảng vàng học sinh theo khối) |
| | `announcements.api.js` | CRUD bảng `announcements` (Thông báo sự kiện sắp diễn ra trên chuông) |
| `js/data/` | `home.data.js` | Dữ liệu tĩnh: 5 tab Chương trình (+ 5 bộ môn Năng khiếu), FAQ Chatbox, link App & Google Sheets |
| `js/modules/` | `announcements.module.js` | Nút Chuông thông báo trên thanh menu, danh sách xổ xuống & popup quảng cáo sự kiện |
| | `students.module.js` | Bảng vàng theo khối, hiệu ứng ruy-băng cuộn xuống đồng bộ & modal xem nguyên ảnh |
| | `teachers.module.js` | Giáo viên ghim đầu trang, thanh trượt đội ngũ & modal Sổ Vàng lật trang |
| | `news.module.js` | Tải & hiển thị lưới Tin tức & Sự kiện tối giản từ Supabase, lọc chuyên mục |
| | `chatbox.module.js` | Chatbox tư vấn Thầy Minh (FAQ tương tác, form đăng ký nhanh, kiểm tra SĐT) |
| | `lead.module.js` | Chuẩn hóa SĐT Việt Nam & gửi đăng ký tư vấn về Google Sheets |
| `js/pages/` | `home.page.js` | Khởi tạo `index.html` (menu mobile, chuyển tab chương trình, form ĐK, tải App theo thiết bị) |
| | `admin.page.js` | Logic `admin.html` (OTP 2 lớp, CRUD 4 tab, ghim GV, bật/tắt chuông, chọn lịch/giờ, sao lưu JSON) |
| | `teacher.page.js` | Tải dữ liệu Supabase & hiển thị trang Profile riêng `teacher.html` |
| | `news.page.js` | Tải dữ liệu Supabase & hiển thị trang đọc bài viết `news.html` cùng tin liên quan |

#### D. Tài nguyên & Tài liệu (`images/`, `video/`, `docs/`)

| Thư mục / Tệp | Chức năng |
| :--- | :--- |
| `images/` | Kho ảnh tĩnh của website (`logo.jpg`, `trong-dong.jpg`, `THCS.jpg`, ảnh chương trình học, CSVC, sự kiện...) |
| `video/` | Kho video tĩnh dùng cho tin tức/sự kiện (`ao-thuat.mp4`, `video-vuinhon.mp4`...) |
| `docs/STATUS.md` | Tổng quan hiện trạng & tiến độ mới nhất của dự án |
| `docs/00_MINDMAP.md` → `09_AI_USAGE.md` | Bộ tài liệu quy trình phát triển (định nghĩa, yêu cầu, thiết kế, phân rã task, công cụ, kiểm thử, nhật ký, phát hành) |

---

## 2. Chức năng chính

- **Trang chủ công khai (`index.html`):**
  - **Hero Trống Đồng Đông Sơn** xoay tròn mượt mà, mây cổ truyền thanh thoát & thẻ chọn nhanh 3 khối học.
  - **Chuông Thông Báo sự kiện sắp diễn ra** trên thanh menu: bấm vào mở bài viết quảng cáo kèm poster nguyên tấm & nút nhắn Zalo.
  - **Bảng vàng thành tích học sinh** (Tiểu học / THCS / THPT) đồng bộ từ Admin, hiệu ứng ruy-băng cuộn xuống đồng bộ & xem nguyên ảnh khi bấm vào.
  - **Chương trình đào tạo:** 5 tab chính + 5 tab con bộ môn Năng khiếu (Cờ vua, Võ thuật, Hội họa, MMA, Tin học IC3).
  - **Đội ngũ Giáo viên & Sổ Vàng mini:** Giáo viên ghim hiển thị ở khung tiêu điểm đầu, thanh trượt lọc theo bộ môn, nút **Sổ Vàng mini** cạnh nút Zalo mở popup lật trang 2×2.
  - **Tin tức & Sự kiện:** Hiển thị tối giản (ảnh/video + nhãn + tiêu đề), bấm vào đọc nguyên bài tại `news.html`.
  - **Chatbox tư vấn Thầy Minh** & Form đăng ký học gửi lead trực tiếp về **Google Sheets**.
- **Trang chi tiết riêng (`teacher.html`, `news.html`):**
  - Tự động tạo trang Profile riêng cho từng giáo viên (`teacher.html?id=gv-db-...`) và trang bài viết riêng cho từng tin tức (`news.html?id=db-...`).
- **Trang quản trị CMS (`admin.html`):**
  - Bảo mật 2 lớp (Email/Password + Google Authenticator TOTP đạt `aal2`).
  - 4 tab quản lý đầy đủ Thêm / Sửa / Xóa / Xem trước: **Tin tức & Sự kiện**, **Đội ngũ Giáo viên** (có tick Ghim đầu trang + ảnh lớp học), **Học sinh thành tích cao**, **Thông báo sự kiện (Chuông)** (có chọn lịch/giờ bo tròn & bật/tắt nhanh).
  - Tự động nén ảnh WebP lưu Supabase Storage, tải video lên Cloudinary, theo dõi dung lượng và sao lưu toàn bộ dữ liệu ra file JSON.

---

## 3. Chạy dự án cục bộ (Local)

Dự án là web tĩnh (HTML5 + Tailwind CSS CDN + Vanilla JS), không cần bước build:

```powershell
cd web_trungtamABC
python -m http.server 5500
```

Sau đó mở trình duyệt tại:
- **Trang chủ:** http://localhost:5500/index.html
- **Trang quản trị:** http://localhost:5500/admin.html
- **Trang Profile giáo viên:** http://localhost:5500/teacher.html
- **Trang chi tiết tin tức:** http://localhost:5500/news.html

---

## 4. Tài liệu liên quan

- Tổng quan & hiện trạng: [docs/STATUS.md](docs/STATUS.md)
- Yêu cầu & Thiết kế: [docs/02_REQUIREMENTS.md](docs/02_REQUIREMENTS.md), [docs/03_DESIGN.md](docs/03_DESIGN.md)
- Tiến độ & Kiểm chứng: [docs/04_BREAKDOWN.md](docs/04_BREAKDOWN.md), [docs/06_VERIFICATION.md](docs/06_VERIFICATION.md)
- Hướng dẫn quản trị Supabase: [HUONG-DAN-ADMIN.md](HUONG-DAN-ADMIN.md)



Công việc còn thiếu 
- giao dien nut thong bao 
- Bảng vàng thành tích của học viên ABC : thêm mục tất cả học sinh 
- feedback phụ huynh 
- sửa chuong