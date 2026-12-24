# Define

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Define (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Tổng quan bài toán, mục tiêu và giới hạn của website & CMS Trung Tâm ABC (`DRAFT`) |

## What — Làm gì?
- Tên dự án: **web-ABC** — Website tuyển sinh & hệ thống quản trị nội dung (CMS) cho **Trung Tâm ABC** (*Dạy Thành Tâm - Học Thành Tài*).
- Bài toán: Cung cấp cổng thông tin chương trình học, đội ngũ giáo viên, tin tức/sự kiện, tư vấn tự động & thu thập lead phụ huynh đáng tin cậy; đồng thời giúp quản trị viên tự đăng/sửa bài viết, quản lý sự kiện, giáo viên, chăm sóc lead và sao lưu dữ liệu.
- Sản phẩm và người sử dụng:
  - **Phụ huynh / học sinh** (truy cập công khai `/` — bundle không chứa code admin, chỉ đọc + gửi form tư vấn).
  - **Quản trị viên trung tâm** (truy cập `/admin` — đăng nhập 2 lớp MFA/TOTP).
- Input / Output chính:
  - *Công khai:* Input là thao tác lọc/chọn tab, câu hỏi chatbox, SĐT đăng ký → Output là thông tin khóa học/giáo viên/tin tức & sự kiện (badge *Sắp diễn ra* / *Đã kết thúc*), câu trả lời FAQ, lead lưu trực tiếp vào Supabase (`leads`).
  - *Quản trị:* Input là email/mật khẩu + OTP, bài viết/sự kiện (`status`, `event_date`, `location`, `is_featured`), hồ sơ giáo viên, cập nhật trạng thái lead, ảnh/video → Output là dữ liệu lưu trên Supabase/Cloudinary, thống kê dung lượng, CSV leads & file backup JSON.
- Chức năng chính: Landing page 7 khối (UI animation + skeleton loading + SEO/Open Graph), chatbox "Thầy Minh" 10 FAQ, form đăng ký học, CMS bài viết & sự kiện, CMS giáo viên, tab quản lý & xuất CSV leads, thống kê hệ thống, xuất backup JSON.

## Why — Vì sao?
- Vấn đề của cách làm hiện tại:
  - `home.page.js` (1.642 dòng) và `admin.page.js` (797 dòng) gom quá nhiều trách nhiệm vào một file; `index.html` chưa dùng chung `js/api/` với `admin.html`.
  - Còn lỗ hổng XSS (`innerHTML` không qua `escapeHtml`), inline `onclick` nối chuỗi, chưa kiểm chứng RLS `aal2` (`backend/schema.sql` trống), Cloudinary unsigned preset chưa khóa restriction.
  - Gửi lead sang Google Apps Script bằng `mode: 'no-cors'` không đọc được lỗi/thành công → nguy cơ rơi lead âm thầm.
  - Tailwind Play CDN biên dịch trên trình duyệt gây chậm/chớp giao diện; thiếu SEO/Open Graph khi chia sẻ Zalo/Facebook; hiệu ứng UI còn tối giản; `video/videotestapp.zip` (~81 MB) làm nặng repo.
- Giá trị mong muốn: Web **nhanh – gọn – đẹp – an toàn – chi phí 0đ** cho dự án thật của trung tâm; tách sạch Public (`/`) và Admin (`/admin`), quản lý đầy đủ bài viết/sự kiện và lead trong 1 hệ thống dễ bàn giao.
- Dấu hiệu hoặc chỉ số thành công:
  - `vite build` tạo 2 bundle tách biệt (`/` không chứa code `/admin`), không lỗi console.
  - Form lead lưu thật vào Supabase `leads` với phản hồi thành công/lỗi rõ ràng.
  - `scripts/check_docs.py` và `scripts/check_provenance.py` chạy đạt sau khi hoàn tất refactor.
  - Các chỉ số chuyển đổi tuyển sinh: `[cần điền]`.

## When — Khi nào?
- Tình huống/kích hoạt nghiệp vụ: Tuyển sinh các khóa mới, cập nhật sự kiện/lịch khai giảng, đăng bài viết & hồ sơ giáo viên, theo dõi phụ huynh đăng ký hàng ngày.
- Thời hạn và mốc thực hiện: `[cần điền]`.

## Where — Ở đâu?
- Nơi dùng, thiết bị, môi trường: Trình duyệt desktop và mobile (responsive; nhận diện Android/iOS để trỏ Google Play/App Store của App ABC Learning Hub).
- Môi trường triển khai: Hosting tĩnh 0đ **Cloudflare Pages** *(khuyến nghị)* hoặc **GitHub Pages / Vercel**, kết hợp **Supabase** và **Cloudinary**.

## Which — Chọn gì, giới hạn gì?
- Phạm vi bản nâng cấp thực tế:
  - Cập nhật bộ tài liệu `docs/` & 19 skills theo chuẩn `Vibe Coding` (Lite Mode). *(Đang làm — chưa sửa code)*
  - **Kiến trúc frontend:** **Vite MPA** (2 entry tĩnh tách biệt trong 1 repo: `/` & `/admin`) + **Tailwind CSS build** (bỏ Play CDN) + **`motion`** (vanilla JS ~4 KB, 60fps, hỗ trợ `prefers-reduced-motion`) + SEO/Open Graph.
  - **Dữ liệu Supabase:** Mở rộng bảng `news_posts` thêm 4 cột (`status`, `event_date`, `location`, `is_featured`) + thêm bảng `leads` (`anon` chỉ `INSERT`, `aal2` quản lý & xuất CSV).
  - Điền `backend/schema.sql` với RLS `aal2` đầy đủ & sửa các lỗ hổng bảo mật.
- Ngoài phạm vi / chủ động loại bỏ:
  - **Không dùng Rust backend** (Axum/Actix) và không dùng WebAssembly frontend: vì đây là dự án thật cho trung tâm, ưu tiên tốc độ triển khai, chi phí hosting 0đ, không nuôi thêm server riêng và dễ bàn giao.
  - Không đổi sang React/Next.js ở giai đoạn này (giữ Vanilla JS + Vite MPA để tận dụng trực tiếp HTML/UI hiện có).
  - Không tự ý xóa/nén lại file trong `images/` và `video/` khi chưa có xác nhận.
  - Không tự ý push/deploy hay đổi dữ liệu production trên Supabase.
- Công nghệ, công cụ bắt buộc: HTML5, **Vite** (MPA), **Tailwind CSS** (build), **`motion`** (animation JS), Vanilla JS (ES Modules), `@supabase/supabase-js@2`, Cloudinary (có khóa restriction preset).
- Ràng buộc thời gian, chi phí, dữ liệu: Gói miễn phí (Cloudflare Pages / GitHub Pages, Supabase Free 500 MB DB / 1 GB Storage, Cloudinary).

## How — Hướng thực hiện
- Cách giải quyết tổng quát: Theo quy trình `Vibe Coding` — chốt tài liệu & thiết kế trước (`01_DEFINE` → `02_REQUIREMENTS` → `03_DESIGN` → `04_BREAKDOWN`), sau đó triển khai lần lượt `TASK-001` (schema/RLS) → `TASK-002` (Vite + Tailwind + Motion + `src/shared/`) → `TASK-003` (Public `/`) → `TASK-004` (Admin `/admin`) → `TASK-005` (dọn legacy + kiểm chứng) → `TASK-006` (bảo mật & repo).
- AI hỗ trợ: Khảo sát mã nguồn, soạn tài liệu & thiết kế, triển khai từng task khi được duyệt (ghi nhận tại `09_AI_USAGE.md`).
- Người chịu trách nhiệm quyết định và kiểm tra: **HoangDang**.
- Cách kiểm chứng dự kiến: `check_docs.py`, `check_provenance.py`, `npm run build` (sau `TASK-002`), kiểm thử thủ công toàn bộ luồng trên trình duyệt.

## Câu hỏi và giả định chưa chốt
| Nội dung | Tác động nếu sai | Ai xác nhận | Trạng thái |
| --- | --- | --- | --- |
| Kiểu khóa chính `id` của `news_posts` & `teachers` trên Supabase thật (`uuid` hay `bigint`/`serial`) | Ảnh hưởng nội dung `backend/schema.sql` và so sánh ID | HoangDang | Chưa xác nhận |
| Có xóa file `video/videotestapp.zip` (~81 MB) khỏi repo hay giữ lại | Giảm kích thước repo Git & thời gian deploy | HoangDang | Chưa xác nhận |
| Có giữ file cũ `HUONG-DAN-ADMIN.md` hay gộp hẳn vào `docs/operations/admin-guide.md` | Tránh trùng lặp tài liệu | HoangDang | Chưa xác nhận |
| Đã đổi mật khẩu Gmail từng ghi trong `README.md` cũ và kiểm tra lịch sử Git chưa | Rủi ro bảo mật tài khoản nếu repo từng công khai | HoangDang | Chưa xác nhận |
| Giữ Google Apps Script làm webhook phụ tùy chọn hay bỏ hẳn sau khi chuyển sang Supabase `leads` | Đơn giản hóa tích hợp ở `TASK-003` | HoangDang | Chưa xác nhận |

## Nguồn và phạm vi
- **Đặc tả gốc (khảo sát thực tế):** `index.html`, `admin.html`, `js/config/env.js`, `js/api/*.js`, `js/pages/*.js`, `README.md`, `HUONG-DAN-ADMIN.md`.
- **Quyết định đã chốt cùng chủ dự án (2026-12-23):** Chọn **Vite MPA + Tailwind CSS build + `motion` + Supabase** (không dùng Rust), mở rộng bảng `news_posts` và thêm bảng `leads`.
- **Trạng thái:** `DRAFT` — chờ HoangDang duyệt tổng thể trước khi triển khai code.
