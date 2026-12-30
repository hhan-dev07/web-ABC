# Yêu cầu và tiêu chí nghiệm thu

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Yêu cầu và tiêu chí nghiệm thu (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-29T09:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Đặc tả chức năng (`FR-001`–`FR-016`), phi chức năng (NFR) và tiêu chí nghiệm thu (`AC-001`–`AC-012`) cho kiến trúc Vite MPA + Supabase (`DRAFT`) |

## Danh sách yêu cầu chức năng (Functional Requirements)

### FR-001 — Điều hướng, nhận diện thiết bị & tải App ABC Learning Hub
- Người sử dụng: Phụ huynh / học sinh.
- Mô tả: Thanh navbar dính (sticky) hỗ trợ menu mobile, nút Chat Zalo và nút tải App tự động nhận diện Android (Google Play), iOS/iPadOS (App Store) hoặc mở modal chọn nền tảng trên desktop/thiết bị khác.
- Quy tắc / Lỗi: Fallback an toàn khi không nhận diện được OS (mở modal lựa chọn).

### FR-002 — Chương trình đào tạo (5 tabs + 5 sub-tabs năng khiếu)
- Người sử dụng: Phụ huynh / học sinh.
- Mô tả: Chuyển đổi 5 tab (`luyen-chu`, `tieu-hoc`, `van-hoa-6-9`, `luyen-thi-thpt`, `nang-khieu-ic3`); riêng tab `nang-khieu-ic3` có 5 sub-tabs (`co-vua`, `vo-thuat`, `hoi-hoa`, `kick-boxing`, `tin-hoc-ic3`). Có nút mở chatbox gắn ngữ cảnh khóa học.

### FR-003 — Danh sách đội ngũ giáo viên & cơ sở vật chất
- Người sử dụng: Phụ huynh / học sinh.
- Mô tả: Tải danh sách giáo viên từ Supabase (`teachers`, ưu tiên **`is_pinned` giảm dần**, sau đó `sort_order` tăng dần, `created_at` giảm dần — tự fallback bỏ `is_pinned` nếu DB chưa migrate), ghép lên trước danh sách mẫu dự phòng; hiển thị **skeleton loading** khi chờ dữ liệu; hỗ trợ lọc nhóm (`all`, `chu-dep`, `van-hoa`, `nang-khieu`, `tro-giang`), carousel ngang, modal chi tiết giáo viên (hiển thị **`quote`** và **`highlights`** nếu có) và lightbox ảnh cơ sở vật chất.
- Trường hợp lỗi: Mất kết nối Supabase vẫn hiển thị danh sách tĩnh dự phòng.

### FR-004 — Tin tức & Sự kiện đa phương tiện (hỗ trợ trạng thái & ghim)
- Người sử dụng: Phụ huynh / học sinh.
- Mô tả: Tải bài viết & sự kiện từ Supabase (`news_posts`), **chỉ hiển thị bản ghi có `status IN ('published', 'ended')`** (ẩn `draft`), ưu tiên bài `is_featured = true` lên đầu rồi mới tới bài mới nhất (`event_date` / `created_at`); ghép lên trước dữ liệu mẫu dự phòng. Hiển thị **skeleton loading**, ngày giờ diễn ra (`event_date`), địa điểm (`location`), tự động gắn badge *"Sắp diễn ra"* (khi `status = 'published'` và `event_date` ≥ hiện tại) hoặc *"Đã kết thúc"* (khi `status = 'ended'` hoặc quá `event_date`). Lọc theo danh mục (`all`, `su-kien`, `khai-giang`, `chia-se`); hỗ trợ ảnh/WebP, video Cloudinary/MP4, YouTube embed, Google Drive preview và modal đọc chi tiết.
- Trường hợp lỗi: Mất kết nối Supabase vẫn hiển thị dữ liệu mẫu; ảnh lỗi dùng ảnh fallback.

### FR-005 — Chatbox tư vấn "Thầy Minh" (9 FAQ + form inline)
- Người sử dụng: Phụ huynh / học sinh.
- Mô tả: Mở/thu nhỏ/làm mới chatbox, trả lời theo 9 FAQ (bỏ mục công khai học phí) hoặc khớp từ khóa, hiển thị form đăng ký inline ngay trong khung chat. Toàn bộ text nhập/hiển thị phải qua `escapeHtml()`.

### FR-006 — Chuẩn hóa SĐT Việt Nam & lưu lead vào Supabase `leads`
- Người sử dụng: Phụ huynh / học sinh.
- Mô tả: Kiểm tra & chuẩn hóa SĐT từ `#lead-form`, form inline chatbox và tin nhắn chatbox bằng **1 hàm duy nhất `normalizeVNPhone()`** (hỗ trợ `+84`, `84`, 9 số tự bù `0`, hợp lệ khi khớp `^0[35789]\d{8}$`), rồi **`INSERT` trực tiếp vào bảng Supabase `leads`** với payload `{ parent_name, parent_phone, program, source }`.
- Quy tắc / Lỗi: **Không dùng `no-cors` làm luồng chính** để biết chính xác kết quả thành công/thất bại; SĐT sai bị chặn tại chỗ, lỗi mạng/DB hiển thị thông báo rõ ràng kèm gợi ý nhắn Zalo.

### FR-007 — Xác thực quản trị 2 lớp (Supabase Auth + MFA TOTP)
- Người sử dụng: Quản trị viên (`/admin` — `admin.html`).
- Mô tả: Bắt buộc đăng nhập bằng email/mật khẩu Supabase Auth; chỉ cho vào dashboard khi mức xác thực đạt `aal2`. Nếu chưa có factor TOTP `verified`, hiển thị luồng quét QR (`enrollTOTP`); nếu đã có, hiển thị form nhập OTP (`verifyOTP`). Hỗ trợ đăng xuất.

### FR-008 — Thống kê dung lượng & số lượng bản ghi hệ thống
- Người sử dụng: Quản trị viên.
- Mô tả: Gọi RPC `get_system_stats()` kết hợp đếm bảng `teachers`, `top_students` (nếu đã migrate) và số lead `new` từ `leads` để hiển thị thanh tiến độ Storage (1024 MB), Database (500 MB), tổng số bài viết/giáo viên/học sinh Bảng Vàng/lead mới và phân bổ theo danh mục.

### FR-009 — Quản lý Bài viết & Sự kiện (CRUD, nháp/xuất bản, lịch sự kiện, media, preview)
- Người sử dụng: Quản trị viên.
- Mô tả: Thêm, sửa, xóa, lọc `news_posts` với đầy đủ trường: `category`, `title`, `summary`, `content`, `author`, **`status` (`draft` / `published` / `ended`)**, **`event_date`** (ngày giờ sự kiện/khai giảng, tùy chọn), **`location`** (địa điểm, tùy chọn), **`is_featured`** (ghim nổi bật). Hỗ trợ nén ảnh WebP (`maxWidth=1200, quality=0.82`) lên Supabase Storage (`news-media`), upload video ≤100 MB lên Cloudinary có thanh tiến độ, hoặc link YouTube/Drive. Tự xóa file cũ trên Supabase khi thay thế/xóa. Có modal xem trước trước khi lưu/xuất bản.

### FR-010 — Quản lý đội ngũ giáo viên (CRUD + nén ảnh WebP + ghim & hồ sơ nâng cao)
- Người sử dụng: Quản trị viên.
- Mô tả: Thêm, sửa, xóa, lọc hồ sơ `teachers` (nhóm, `sort_order`, **`is_pinned`**, họ tên, bộ môn, nhãn, bằng cấp, tóm tắt, tiểu sử, **`quote`**, **`highlights`**, ảnh đại diện nén WebP `maxWidth=900, quality=0.85`). Tự fallback bỏ 3 cột mới nếu DB chưa migrate. Tự xóa ảnh cũ khi thay/xóa. Có modal xem trước hồ sơ.

### FR-011 — Sao lưu dữ liệu JSON
- Người sử dụng: Quản trị viên.
- Mô tả: Tải toàn bộ `news_posts`, `teachers`, `leads`, `top_students`, `announcements` và `site_settings` (nếu đã migrate) qua API, xuất file `backup-trungtam-abc-YYYY-MM-DD.json`.

### FR-012 — Quản lý Leads đăng ký học (CRM gọn trong `/admin`)
- Người sử dụng: Quản trị viên (`aal2`).
- Mô tả: Xem danh sách phụ huynh đăng ký từ bảng `leads` (mới nhất trước), lọc theo `status` (`new` / `contacted` / `enrolled`), cập nhật trạng thái & ghi chú (`note`) chăm sóc, xóa bản ghi rác, và **xuất file CSV/Excel** (`leads-trungtam-abc-YYYY-MM-DD.csv`, mã hóa UTF-8 BOM để mở đúng tiếng Việt trong Excel).

### FR-013 — UI Animation & SEO / Open Graph
- Người sử dụng: Phụ huynh / học sinh & kênh chia sẻ Zalo/Facebook.
- Mô tả: Trang công khai `/` có hiệu ứng mượt bằng thư viện **`motion`** (Hero stagger, scroll-reveal khi cuộn tới từng khối, chuyển tab & modal fade/scale mượt, skeleton loading khi fetch Supabase). **Bắt buộc tôn trọng `prefers-reduced-motion`**. Bổ sung đầy đủ thẻ `<meta name="description">` và Open Graph (`og:title`, `og:description`, `og:image`, `og:type`) trên `index.html`.

### FR-014 — Bảng Vàng học sinh thành tích cao (Hall of Fame — `top_students`)
- Người sử dụng: Phụ huynh / học sinh (`/`) và Quản trị viên (`/admin`).
- Mô tả (Công khai `/`): Hiển thị khối **Gương mặt học sinh thành tích cao** theo phong cách Warm Academic Editorial, lọc theo khối (`all`, `tieu-hoc`, `thcs`, `thpt`), thẻ ảnh kèm ruy-băng điểm, modal xem chi tiết thành tích, tải dữ liệu từ Supabase `top_students` và tự fallback về 3 hồ sơ mẫu nếu bảng chưa migrate hoặc trống.
- Mô tả (Quản trị `/admin`): Tab **Bảng Vàng học sinh** cho phép thêm/sửa/xóa/lọc học sinh theo khối (`level`, `sort_order`, `name`, `school`, `score`, `score_label`, `achievement`), tải ảnh nén WebP lên `news-media` (`students/`), xóa DB trước Storage; dữ liệu `top_students` được đếm ở thống kê và gộp vào sao lưu JSON (`FR-008`, `FR-011`).

### FR-015 — Chuông thông báo sự kiện & Modal ưu đãi (`announcements`)
- Người sử dụng: Phụ huynh / học sinh (`/`) và Quản trị viên (`/admin`).
- Mô tả (Công khai `/`): Nút chuông thông báo trên navbar kèm badge số lượng thông báo đang bật (`is_active = true`); nếu chỉ có đúng 1 thông báo sẽ mở thẳng modal chi tiết, ngược lại mở dropdown danh sách. Chống XSS/URL độc hại (`normalizeAnnouncementRow`), fallback trạng thái rỗng khi bảng chưa migrate.
- Mô tả (Quản trị `/admin`): Tab **Thông báo sự kiện** cho phép thêm/sửa/xóa/bật-tắt hiển thị (`badge`, `sort_order`, `is_active`, `title`, `event_time`, `summary`, `content`, `cta_label`, `cta_link`, ảnh nén WebP lưu tại `announcements/`), xóa DB trước Storage; dữ liệu `announcements` được gộp vào Backup JSON (`FR-011`).

### FR-016 — Cài đặt Trang & Quản trị nội dung toàn diện không cần code (`site_settings`)
- Người sử dụng: Quản trị viên (`/admin`) và Phụ huynh / học sinh (`/`).
- Mô tả: Dùng **1 bảng Supabase duy nhất `site_settings`** (`key text PK`, `value jsonb`, `updated_at`) với 4 khóa cấu hình: `page_info` (thương hiệu, Hero, ảnh bìa, 3 số liệu Hero, 4 số liệu thành tích, liên hệ, mạng xã hội, link App), `programs` (ghi đè 5 chương trình + 5 bộ môn năng khiếu), `facilities_testimonials` (danh sách cơ sở vật chất & nhận xét phụ huynh) và `chatbox_faq` (danh sách hỏi-đáp tự động của "Thầy Minh").
- Quy tắc / Lỗi: Trang chủ `/` gọi đúng 1 query lúc mở trang, ghi đè an toàn (kiểm tra `isSafeUrl`, thoát HTML); phần nào chưa sửa hoặc chưa migrate tự giữ mặc định trong code. Trang `/admin` thêm tab **Cài đặt Trang** kiểu Facebook Page Settings (4 sub-tab, upload ảnh nén WebP vào `settings/`, nút khôi phục mặc định, báo banner nếu chưa migrate bảng) và gộp `site_settings` vào Backup JSON (`FR-011`).

## Tiêu chí nghiệm thu
| Mã | Điều kiện ban đầu | Thao tác | Kết quả mong đợi |
| --- | --- | --- | --- |
| AC-001 | Mở `/` trên desktop/mobile | Bấm menu mobile, nút Zalo, nút Tải App | Mobile menu đóng/mở đúng; desktop hiện modal chọn store, Android/iOS mở đúng store URL |
| AC-002 | Đang ở khối Chương trình | Chuyển lần lượt 5 tabs và 5 sub-tabs năng khiếu | Nội dung cập nhật mượt, nút tư vấn mở chatbox với ngữ cảnh khóa học |
| AC-003 | Có hoặc mất mạng tới Supabase | Mở `/`, lọc giáo viên/tin tức, mở modal | Hiện skeleton khi đang tải; có dữ liệu DB thì hiện trên đầu; mất mạng vẫn hiện dữ liệu mẫu không vỡ layout |
| AC-004 | Tạo 1 bài `draft`, 1 sự kiện `published` tương lai, 1 sự kiện `ended` (hoặc quá hạn) | Mở `/` và xem khối Tin tức & Sự kiện | Bài `draft` **bị ẩn** hoàn toàn; sự kiện `is_featured` ưu tiên đầu; hiện đúng ngày/địa điểm và badge *"Sắp diễn ra"* / *"Đã kết thúc"* |
| AC-005 | Nhập SĐT hợp lệ (`090...`, `+8490...`, `901234567`) và sai (`12345`) | Gửi `#lead-form` hoặc form inline chatbox | SĐT sai bị chặn có cảnh báo; SĐT đúng lưu thật vào Supabase `leads` và nhận phản hồi xác nhận (hoặc báo lỗi thật nếu mất mạng) |
| AC-006 | Chưa đăng nhập hoặc mới ở `aal1` | Mở `/admin` (`admin.html`) | Bị chặn ở màn login/enroll/verify OTP, không lộ dashboard hay dữ liệu `leads` |
| AC-007 | Đã đăng nhập `aal2` | Thêm/sửa/xóa bài viết & sự kiện (đủ `status`, `event_date`, `location`, `is_featured`), giáo viên; xuất Backup JSON | DB cập nhật đúng, preview chạy đúng, file cũ trên Storage bị xóa, file backup JSON hợp lệ |
| AC-008 | Đã đăng nhập `aal2` | Mở tab Leads, lọc theo `status`, đổi `new` → `contacted`, thêm ghi chú, bấm Xuất CSV | Cập nhật lưu bền vững trên Supabase; file CSV mở bằng Excel hiển thị đúng tiếng Việt có dấu |
| AC-009 | Chạy `npm run build` và mở bản production | Kiểm tra bundle `/`, console, animation & `prefers-reduced-motion`, `og:*` tags, `check_provenance.py`, `check_docs.py` | 2 bundle tách biệt (`/` không chứa code `/admin`), không lỗi console, tắt animation khi bật `prefers-reduced-motion`, đủ thẻ OG, cả 2 check scripts exit 0 |
| AC-010 | Mở `/` (có/chưa migrate `top_students`) hoặc `/admin` (`aal2`) | Lọc khối `all`/`tieu-hoc`/`thcs`/`thpt`, bấm thẻ mở modal chi tiết; Admin CRUD `top_students` & xuất Backup JSON | Trang `/` hiển thị 3 thẻ mẫu (hoặc dữ liệu DB), lọc đúng, modal mở/đóng sạch; Admin lưu/xóa DB trước Storage & backup gồm `top_students` |
| AC-011 | Mở `/` (có/chưa migrate `announcements`) hoặc `/admin` (`aal2`) | Bấm chuông thông báo trên navbar, kiểm tra chatbox 9 FAQ không hiện học phí, kiểm tra tab THCS/THPT dùng ảnh thật; Admin CRUD `announcements` & ghim giáo viên | Chuông mở dropdown/modal sạch, không lỗi JS khi chưa migrate; chatbox còn 9 FAQ (bỏ `faq_2`); ảnh `THCS.jpg`/`THPT.jpg` hiển thị đủ; Admin có tab Thông báo sự kiện & ô ghim/quote/highlights giáo viên |
| AC-012 | Mở `/` (có/chưa migrate `site_settings`) hoặc `/admin` (`aal2`) | Mở tab **Cài đặt Trang** (4 sub-tab), sửa nội dung/ảnh WebP/khôi phục mặc định, xuất Backup JSON | Trang `/` giữ nguyên mặc định nếu chưa migrate và ghi đè đúng khi có dữ liệu DB (chặn URL độc hại); `/admin` hiển thị đủ 4 sub-tab editor, báo banner nếu thiếu bảng và gộp `site_settings` vào Backup JSON |

## Yêu cầu chất lượng (NFR)
- **Bảo mật & phân quyền:** Không lưu mật khẩu/key bí mật (`service_role`) trong repo; RLS `aal2` khóa ghi/xóa `news_posts`, `teachers`, Storage `news-media` và khóa đọc/sửa/xóa `leads`; `news_posts` công khai chỉ trả `status IN ('published', 'ended')`; toàn bộ text render HTML qua `escapeHtml()`; bỏ inline `onclick` nối chuỗi; khóa restriction trên Cloudinary upload preset.
- **Khả năng bảo trì:** Tách Vite MPA rõ ranh giới (`src/shared/`, `src/public/`, `src/admin/`), không còn code chết hoặc hàm preview trùng.
- **Tương thích trình duyệt & thiết bị:** Chrome/Edge/Safari hiện đại; responsive mobile → desktop; hỗ trợ `prefers-reduced-motion`.
- **Hiệu năng:** Build **Tailwind CSS** tĩnh (bỏ Play CDN), gói `motion` v12 nhẹ, nén ảnh WebP phía client trước khi upload. Số đo build thực tế (`npm run build`, `972ms`): CSS `75.79 kB` (gzip `12.62 kB`), public entry JS `151.27 kB` (gzip `49.60 kB`), shared chunk `241.77 kB` (gzip `64.14 kB`), admin JS `49.93 kB` (gzip `13.53 kB`). LCP thực tế: `[chưa đo]`.

## Theo dõi liên kết
| Yêu cầu | Thiết kế liên quan | Đầu việc | File / hàm triển khai | Kiểm chứng | Bằng chứng |
| --- | --- | --- | --- | --- | --- |
| FR-001 / AC-001 | `03_DESIGN` §Public | TASK-003 | `src/public/navbar.js` | VERIFY-003 | Playwright `/` PASS (chưa test thiết bị Android/iOS thật) |
| FR-002 / AC-002 | `03_DESIGN` §Public | TASK-003 | `src/public/programs.js`, `src/shared/data/programs.data.js` | VERIFY-003 | Playwright `/` tabs & talent sub-tabs PASS |
| FR-003 / AC-003 | `03_DESIGN` §Shared & Public | TASK-002, TASK-003 | `src/shared/api/teachers.api.js`, `src/public/teachers.js`, `src/public/lightbox.js` | VERIFY-003 | Playwright `/` filter, modal, lightbox PASS |
| FR-004 / AC-003, AC-004 | `03_DESIGN` §Shared, Public & DB | TASK-001, TASK-002, TASK-003 | `src/shared/api/news.api.js`, `src/public/news-events.js`, `src/shared/utils/media-url.js`, `src/shared/utils/date.js` | VERIFY-003 | `tests/date.test.js`, `tests/dom-and-media.test.js` PASS; Playwright `/` PASS (chờ apply `schema.sql` cho DB thật) |
| FR-005 / AC-005 | `03_DESIGN` §Public | TASK-003 | `src/public/chatbox.js`, `src/shared/data/faq.data.js` | VERIFY-003 | Playwright `/` FAQ, fee `550.000` vs `09123` PASS |
| FR-006 / AC-005 | `03_DESIGN` §Shared, Public & DB | TASK-001, TASK-002, TASK-003 | `src/shared/utils/phone.js`, `src/shared/api/leads.api.js`, `src/public/lead-form.js` | VERIFY-003 | `tests/phone.test.js` PASS; Playwright chặn SĐT sai PASS (chưa test insert DB thật) |
| FR-007 / AC-006 | `03_DESIGN` §Admin | TASK-004 | `src/shared/api/auth.api.js`, `src/admin/auth-mfa.js` | VERIFY-004 | Playwright `/admin.html` khóa ở `#login-section` (`aal2` gate; chưa test đăng nhập thật) |
| FR-008 / AC-007 | `03_DESIGN` §Admin | TASK-004 | `src/admin/stats.js` | VERIFY-004 | Đã qua `independent-reviewer`; chờ test MFA `aal2` thật |
| FR-009 / AC-007 | `03_DESIGN` §Admin & DB | TASK-001, TASK-004 | `src/admin/news-events-manager.js`, `src/admin/preview-modal.js`, `src/shared/api/media.api.js` | VERIFY-004 | Đã sửa P1-2 (DB trước Storage) & qua `independent-reviewer`; chờ test thật |
| FR-010 / AC-007 | `03_DESIGN` §Admin | TASK-004 | `src/admin/teacher-manager.js`, `src/admin/preview-modal.js` | VERIFY-004 | Đã sửa P1-2 & `sort_order=0`; chờ test thật |
| FR-011 / AC-007 | `03_DESIGN` §Admin | TASK-004 | `src/admin/backup.js` | VERIFY-004 | Đã thêm `try/catch`; chờ test thật |
| FR-012 / AC-008 | `03_DESIGN` §Admin & DB | TASK-001, TASK-004 | `src/shared/api/leads.api.js`, `src/admin/leads-manager.js` | VERIFY-004 | `tests/leads-csv.test.js` (UTF-8 BOM + formula injection) PASS; chờ test Excel/DB thật |
| FR-013 / AC-009 | `03_DESIGN` §Public | TASK-002, TASK-003 | `index.html`, `src/shared/styles/main.css`, `src/public/animations.js` | VERIFY-005 | Playwright `scroll()` (`0 → 0.0938`), counter `10.000+`, `reducedMotion`, OG tags PASS |
| FR-014 / AC-010 | `03_DESIGN` §Shared, Public, Admin & DB | TASK-007 | `src/shared/api/students.api.js`, `src/shared/data/fallback-students.data.js`, `src/public/students.js`, `src/admin/student-manager.js`, `backend/schema.sql` | VERIFY-006 | `tests/students.test.js` (4/4), Playwright `/` & `/admin.html` PASS (chờ migrate `top_students` thật) |
| FR-015 / AC-011 | `03_DESIGN` §Shared, Public, Admin & DB | TASK-008 | `src/shared/data/announcements.data.js`, `src/shared/api/announcements.api.js`, `src/public/announcements.js`, `src/admin/announcement-manager.js`, `backend/schema.sql` | VERIFY-007 | `tests/huuandev-port.test.js` (5/5), Playwright `/` & `/admin.html` PASS (mobile header overflow đã sửa) |
| FR-016 / AC-012 | `03_DESIGN` §Shared, Public, Admin & DB | TASK-009 | `src/shared/data/site-settings.data.js`, `src/shared/api/site-settings.api.js`, `src/public/site-settings.js`, `src/admin/site-settings-manager.js`, `backend/schema.sql` | VERIFY-008 | `tests/site-settings.test.js` (7/7), Playwright `/` & `/admin.html` PASS (chờ chạy `schema.sql` tạo bảng `site_settings`) |
| NFR / AC-009 | `03_DESIGN` §Ranh giới | TASK-005, TASK-006 | `vite.config.js`, `index.html`, `admin.html`, `src/**`, `backend/schema.sql`, `tests/**` | VERIFY-005 | `npm test` (32/32), `npm run build` (`972ms`, 0 leak admin), `check_provenance.py` (`PASS — 0 lỗi`), `check_docs.py` (`sạch`) |

*Ghi chú: Chi tiết bằng chứng thực thi xem [06_VERIFICATION.md](06_VERIFICATION.md) và [../runs/2026-12-23/02_vite_mpa_build/EXEC.md](../runs/2026-12-23/02_vite_mpa_build/EXEC.md).*

## Nguồn và phạm vi
- **Đặc tả gốc (suy ngược từ mã nguồn hiện hữu):** `index.html`, `admin.html`, `js/api/*.js`, `js/pages/home.page.js`, `js/pages/admin.page.js`.
- **Quyết định bổ sung (2026-12-23):** Thêm yêu cầu `FR-012` (Leads CRM), `FR-013` (UI Animation + SEO/OG), mở rộng `FR-004`/`FR-009` (quản lý bài viết & sự kiện) và nâng cấp `FR-006` (Supabase `leads` thay `no-cors`).
- **Quyết định bổ sung (2026-12-24):** Port `FR-014` (Bảng Vàng học sinh thành tích cao `top_students`) và đồng bộ cấu trúc Supabase thật (`bigint`, whitelist email admin) từ nhánh `origin/huuan`.
- **Quyết định bổ sung (2026-12-29):** Port `FR-015` (chuông thông báo & modal ưu đãi `announcements`), ghim giáo viên (`is_pinned`, `quote`, `highlights`), ảnh `THCS.jpg`/`THPT.jpg`, bỏ thông tin học phí khỏi chatbox/FAQ và thêm `robots.txt` từ nhánh `origin/huuandev`.
- **Quyết định bổ sung (2026-12-29):** Thêm `FR-016` (CMS **Cài đặt Trang** kiểu Facebook Page qua bảng `site_settings` cho 4 mảng: Thông tin Trang/Hero, Chương trình học, Cơ sở vật chất & Cảm nhận, Hỏi-Đáp Chatbox).
- **Trạng thái:** `DRAFT` — chờ HoangDang duyệt.
