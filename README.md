# TRUNG TÂM ABC — Website Tuyển Sinh & Quản Trị Nội Dung (`web_trungtamABC`)

Website giới thiệu chương trình đào tạo, đội ngũ giáo viên, tin tức/sự kiện của **Trung Tâm ABC** (*Dạy Thành Tâm - Học Thành Tài*) và hệ thống quản trị nội dung (CMS) tích hợp **Supabase** + **Cloudinary**.

> [!IMPORTANT]
> Tài liệu này đã gỡ bỏ các ghi chú nhạy cảm cũ. Nếu dự án từng được đẩy lên kho Git công khai, vui lòng đổi mật khẩu các tài khoản liên quan.

---

## 1. Cấu trúc thư mục

```text
web_trungtamABC/
├── index.html                  # Trang chủ công khai (Phụ huynh & Học sinh)
├── admin.html                  # Trang quản trị CMS (yêu cầu đăng nhập + OTP 2 lớp)
├── HUONG-DAN-ADMIN.md          # Hướng dẫn chi tiết kiến trúc & vận hành Supabase
├── docs/                       # Bộ tài liệu dự án (STATUS, DEFINE, REQUIREMENTS, DESIGN, BREAKDOWN...)
├── images/                     # Kho ảnh tĩnh của website (logo, ảnh bìa, giáo viên, CSVC...)
├── video/                      # Kho video tĩnh mẫu
├── js/
│   ├── config/
│   │   └── env.js              # Cấu hình kết nối Supabase & Cloudinary
│   ├── api/                    # Tầng giao tiếp dữ liệu (không chạm DOM)
│   │   ├── auth.api.js         # Đăng nhập, MFA/OTP (AAL2) & đăng xuất
│   │   ├── media.api.js        # Nén ảnh WebP (Supabase) & upload video (Cloudinary)
│   │   ├── news.api.js         # CRUD bài viết tin tức & thống kê hệ thống
│   │   └── teachers.api.js     # CRUD hồ sơ đội ngũ giáo viên
│   └── pages/                  # Điều khiển giao diện từng trang
│       ├── home.page.js        # Logic trang chủ index.html
│       └── admin.page.js       # Logic trang quản trị admin.html
└── backend/
    └── schema.sql              # Lưu trữ SQL schema, RLS & RPC (đồng bộ ở Giai đoạn 2)
```

---

## 2. Chức năng chính

- **Trang chủ công khai (`index.html`):**
  - 7 khối nội dung: Hero, Nỗi đau & Giải pháp, 5 tab Chương trình đào tạo (+ 5 tab con Năng khiếu), Đội ngũ Giáo viên & Cơ sở vật chất, Tin tức & Sự kiện (lọc theo chuyên mục + xem chi tiết ảnh/video/YouTube), Bảng vàng & Form đăng ký, Footer.
  - Chatbox tư vấn (Thầy Minh) kèm chuẩn hóa số điện thoại Việt Nam và gửi lead về Google Sheets.
  - Điều hướng tải App **ABC Learning Hub** theo thiết bị (Android / iOS / Desktop).
- **Trang quản trị CMS (`admin.html`):**
  - Bảo mật 2 lớp (Email/Password + Google Authenticator TOTP đạt `aal2`).
  - Thêm / Sửa / Xóa và Xem trước (Preview 2 bên) bài viết & hồ sơ giáo viên.
  - Tự động nén ảnh sang WebP trước khi lưu Supabase Storage; tải video thẳng lên Cloudinary.
  - Theo dõi dung lượng Database/Storage và sao lưu dữ liệu ra file JSON.

---

## 3. Chạy dự án cục bộ (Local)

Dự án là web tĩnh (HTML5 + Tailwind CSS CDN + Vanilla JS), không cần bước build:

```powershell
python -m http.server 5500
```

Sau đó mở trình duyệt tại:
- Trang chủ: `http://localhost:5500/index.html`
- Trang quản trị: `http://localhost:5500/admin.html`

---

## 4. Tài liệu liên quan

- Tổng quan & hiện trạng: [docs/STATUS.md](docs/STATUS.md)
- Yêu cầu & Thiết kế: [docs/02_REQUIREMENTS.md](docs/02_REQUIREMENTS.md), [docs/03_DESIGN.md](docs/03_DESIGN.md)
- Tiến độ & Kiểm chứng: [docs/04_BREAKDOWN.md](docs/04_BREAKDOWN.md), [docs/06_VERIFICATION.md](docs/06_VERIFICATION.md)
- Hướng dẫn quản trị Supabase: [HUONG-DAN-ADMIN.md](HUONG-DAN-ADMIN.md)
