# Define

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Define |
| Created date | 2026-12-24 |
| Created by | hhan-dev07 |
| Last updated | 2026-12-24T12:10+07:00 |
| Updated by | Antigravity |
| Phạm vi | Toàn bộ hệ thống `web_trungtamABC` |

## What — Làm gì?
- **Tên dự án:** Website Tuyển Sinh & Hệ Thống Quản Trị Nội Dung — **TRUNG TÂM ABC** (`web_trungtamABC`).
- **Bài toán:** Xây dựng website giới thiệu chương trình đào tạo (Luyện chữ đẹp, Tiểu học 1–5, THCS 6–9, THPT 10–12, Năng khiếu & Tin học IC3), đội ngũ giáo viên, tin tức/sự kiện và thu thập đăng ký tư vấn; đồng thời cung cấp trang CMS bảo mật để quản trị viên tự đăng/sửa/xóa bài viết và hồ sơ giáo viên.
- **Sản phẩm và người sử dụng:**
  - `index.html`: Phụ huynh & học sinh xem thông tin công khai, dùng Chatbox/Form đăng ký, tải App ABC Learning Hub.
  - `admin.html`: Quản trị viên trung tâm đăng nhập bảo mật 2 lớp (OTP) để quản trị nội dung và sao lưu JSON.
- **Input / Output chính:**
  - Phụ huynh nhập tên, SĐT, chương trình quan tâm → gửi về Google Sheets qua Google Apps Script.
  - Admin nhập bài viết / hồ sơ giáo viên + ảnh/video → ảnh nén WebP lên Supabase Storage, video lên Cloudinary, metadata lưu Supabase PostgreSQL → tự đồng bộ ra `index.html`.

## Why — Vì sao?
- **Vấn đề trước đây:** Phải sửa code thủ công để thêm giáo viên hoặc bài viết tin tức.
- **Giá trị mong muốn:** Tự chủ cập nhật nội dung, chi phí vận hành 0đ (GitHub Pages + Supabase Free + Cloudinary Free), giao diện thân thiện mobile/desktop, tăng chuyển đổi tư vấn phụ huynh.

## When — Khi nào?
- Vận hành liên tục quanh năm cho các đợt tuyển sinh, khai giảng, sự kiện và cập nhật đội ngũ.

## Where — Ở đâu?
- Trình duyệt Mobile, Tablet, Desktop; triển khai trên **GitHub Pages** kết nối Supabase Cloud, Cloudinary và Google Apps Script.

## Which — Chọn gì, giới hạn gì?
- **Phạm vi hiện tại:** Landing page công khai, Chatbox FAQ + form lead, CMS Tin tức & Giáo viên (AAL2), nén ảnh WebP & upload video Cloudinary, Export JSON, SEO/OpenGraph cơ bản.
- **Ngoài phạm vi đợt này:** Thanh toán học phí online, quản lý học viên/điểm danh (thuộc App ABC Learning Hub), Import JSON (để Giai đoạn 4), tách nhỏ `home.page.js` (để Giai đoạn 4).
- **Công nghệ bắt buộc:** HTML5, Tailwind CSS CDN, Vanilla JS, Supabase JS v2, Cloudinary Unsigned Upload, Google Apps Script.

## How — Hướng thực hiện
- Kiến trúc Serverless Static tách biệt tầng `js/config/`, `js/api/`, `js/pages/`.
- Thực hiện theo từng giai đoạn trong `docs/04_BREAKDOWN.md`; người phụ trách (`hhan-dev07`) kiểm tra và duyệt kết quả.

## Câu hỏi và giả định còn mở
| Nội dung | Tác động nếu sai | Ai xác nhận | Trạng thái |
| --- | --- | --- | --- |
| Cấu trúc DDL & RLS thực tế trên Supabase | Cần đối chiếu để hoàn thiện `backend/schema.sql` ở Giai đoạn 2 | `hhan-dev07` | Tạm hoãn sang Giai đoạn 2 |
| Các ảnh chưa tham chiếu trong `images/` & `video/videotestapp.zip` | Chiếm dung lượng repo nếu là file nháp | `hhan-dev07` | Chờ xác nhận xóa/giữ |

## Nguồn và phạm vi
- **Nguồn gốc:** `README.md`, `HUONG-DAN-ADMIN.md`, bản doc đã duyệt `project_docs_draft.md`.
- **Phạm vi:** Định nghĩa bài toán và phạm vi thống nhất cho `web_trungtamABC`.
