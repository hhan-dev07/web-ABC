# Kiến trúc module Trang chủ (`src/public/`)

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Đặc tả module trang chủ `/` (`index.html`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-29T09:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Đặc tả triển khai `src/public/*` (12 module, tích hợp Motion UI `motion` v12, Hall of Fame, Chuông thông báo & CMS `site_settings`) và `index.html` (`DRAFT`) |

## 1. Danh sách module (`src/public/`)
| File | Yêu cầu | Trách nhiệm chính | Dữ liệu / API dùng |
| --- | --- | --- | --- |
| `main.js` | `FR-001`–`FR-006`, `FR-013` | Entry của Vite cho `index.html`; nạp `main.css`, khởi tạo toàn bộ module & gắn event delegation | Các module `src/public/*` |
| `navbar.js` | `FR-001` | Đóng/mở mobile menu, nút Tải App (Android/iOS/modal chọn store), cập nhật `#current-year` | `APP_LINKS`, `detectDeviceOS`, `dom.js` |
| `programs.js` | `FR-002` | Render 5 tab chương trình + 5 sub-tab năng khiếu (kèm chuyển tab mượt), nút tư vấn mở chatbox | `programs.data.js`, callback sang `chatbox.js`, `animations.js` |
| `teachers.js` | `FR-003` | Hiện **skeleton loading**, tải `TeachersAPI.getAll()`, ghép lên trước dữ liệu mẫu, hiện badge **`Nổi bật`** khi `isPinned`, lọc nhóm, carousel, modal chi tiết (kèm `quote` & `highlights`) | `TeachersAPI`, `fallback-teachers.data.js`, `dom.js`, `escapeHtml` |
| `students.js` | `FR-014` | Khối **Bảng Vàng học sinh thành tích cao** (Hall of Fame): tải `StudentsAPI.getAll()`, fallback 3 mẫu, lọc khối (`all`, `tieu-hoc`, `thcs`, `thpt`), thẻ Editorial kèm ruy-băng điểm & modal chi tiết | `StudentsAPI`, `fallback-students.data.js`, `dom.js`, `media-url.js`, `animations.js` |
| `announcements.js` | `FR-015` | **Chuông thông báo sự kiện** trên navbar: tải `AnnouncementsAPI.getAll(true)`, hiện badge số lượng, bấm 1 thông báo mở thẳng modal hoặc mở dropdown khi có nhiều; chống XSS/URL độc hại | `AnnouncementsAPI`, `announcements.data.js`, `dom.js`, `animations.js` |
| `site-settings.js` | `FR-016` | Đọc `SiteSettingsAPI.getAll()` (1 query), ghi đè an toàn Thông tin Trang/Hero/số liệu/liên hệ/link App, Chương trình học, Cơ sở vật chất, Cảm nhận & FAQ Chatbox (giữ mặc định nếu chưa migrate) | `SiteSettingsAPI`, `site-settings.data.js`, `programs.js`, `chatbox.js`, `navbar.js` |
| `news-events.js` | `FR-004` | Hiện **skeleton loading**, tải `NewsAPI.getPublic()` (chỉ `published`/`ended`, ưu tiên `is_featured`), ghép lên trước dữ liệu mẫu, hiện **`event_date`**, **`location`**, badge *"Sắp diễn ra"* / *"Đã kết thúc"*, lọc danh mục, modal chi tiết | `NewsAPI`, `fallback-news.data.js`, `media-url.js`, `date.js`, `dom.js`, `escapeHtml` |
| `chatbox.js` | `FR-005`, `FR-006` | Đóng/mở/làm mới chatbox "Thầy Minh", 9 FAQ menu (không hiện học phí), khớp từ khóa, nhúng form đăng ký inline; thoát HTML mọi tin nhắn | `faq.data.js`, `lead-form.js`, `escapeHtml` |
| `lead-form.js` | `FR-006` | Xử lý `#lead-form` và form inline chatbox bằng 1 hàm `normalizeVNPhone()`, gọi **`LeadsAPI.submit()`** (Supabase `leads`), hiển thị trạng thái đang gửi / thành công / lỗi thật kèm link Zalo dự phòng | `normalizeVNPhone`, `LeadsAPI` |
| `lightbox.js` | `FR-003` | Di chuyển script inline `#facility-lightbox` từ `index.html` + `scrollSolutionsCarousel` | `dom.js` |
| `animations.js` | `FR-013` | Tích hợp **`motion` v12** (vanilla JS) theo feel presets `motion.dev/ui` (`MOTION_PRESETS`: `snap`, `ui`, `gentle`, `counter`): thanh tiến độ cuộn (`#scroll-progress-bar`), Hero stagger & parallax badge `10.000+`, đếm số tăng dần (`data-count-to`), bento group reveal (`data-reveal-group`), spring `hover()`/`press()`, card cascade (`animateCardsEntrance`), active pill (`animateActivePill`), modal & chatbox popover (`animateChatOpen`/`animateChatMessage`); **tự tắt hiệu ứng & ẩn thanh tiến độ khi `prefers-reduced-motion: reduce`** | `motion` |

### Chi tiết hooks Motion UI trong `index.html` & `src/public/`
- `#scroll-progress-bar` (dưới `<header>`): gắn `scroll(animate(bar, { scaleX: [0, 1] }))`; ẩn khi bật `prefers-reduced-motion`.
- `[data-hero-animate]`: stagger fade-up lệch nhịp ở Hero.
- `[data-hero-parallax]` & `[data-count-to="10000"][data-count-suffix="+"]`: parallax badge nổi & bộ đếm số định dạng `vi-VN` (`10.000+`).
- `[data-reveal]` / `[data-reveal-group]` + `[data-reveal-item]`: trượt lên khi cuộn tới (`y` + `scale`, không flash `opacity`).
- `[data-motion-hover]` / `[data-motion-press]`: cử chỉ spring trên card giải pháp, quy trình 4 bước, nút CTA/tab/filter/chat.
- `programs.js`, `teachers.js`, `news-events.js`, `chatbox.js`: gọi `animateActivePill`, `animateTabSwap`, `animateCardsEntrance`, `animateChatOpen`, `animateChatMessage`.

## 2. Nâng cấp SEO / Open Graph & Favicon trong `index.html`
- Bổ sung `<link rel="icon" type="image/jpeg" href="images/logo.jpg" />`, `<meta name="description">`, `<meta property="og:title">`, `<meta property="og:description">`, `<meta property="og:image">`, `<meta property="og:type" content="website">`, `<meta property="og:locale" content="vi_VN">`.
- Bỏ thẻ `<script src="https://cdn.tailwindcss.com">`, script CDN Supabase cũ và toàn bộ inline `on*=` (chuyển ảnh lỗi sang `data-fallback-src` / `data-fallback-next-sibling` qua capture listener ở `src/public/main.js`). Vite nạp trực tiếp từ `src/public/main.js`.

## 3. Code chết / chồng chéo sẽ loại bỏ ở `TASK-003`
- `openNewPostModal`, `closeNewPostModal` và listener `#new-post-form` (modal không tồn tại trong `index.html`).
- Capture-phase `keydown`/`click`/`submit` interceptor và 2 đoạn regex SĐT trùng nhau (gom hết về `normalizeVNPhone` trong `lead-form.js` / `chatbox.js`).
- Gắn trực tiếp `window.renderTeachersGrid`, `window.scrollTeachersCarousel`, `window.filterTeachers`, `window.openTeacherDetail`, `window.closeTeacherDetail`.

## 4. Quy ước chuyển đổi inline handler ở `index.html`
| Inline cũ | Thuộc tính mới | Module xử lý |
| --- | --- | --- |
| `onclick="openSmartAppStore(event)"` | `data-action="open-app-store"` | `navbar.js` |
| `onclick="closeAppModal()"` | `data-action="close-app-modal"` | `navbar.js` |
| `onclick="switchProgramTab('...')"` | `data-program-tab="..."` | `programs.js` |
| `onclick="filterTeachers('...')"` | `data-teacher-filter="..."` | `teachers.js` |
| `onclick="scrollTeachersCarousel(±1)"` | `data-teacher-scroll="±1"` | `teachers.js` |
| `onclick="openTeacherDetail('gv-leader')"` | `data-teacher-detail="gv-leader"` | `teachers.js` |
| *(Hall of Fame — port từ `origin/huuan`)* | `data-student-level="..."`, `data-student-id="..."`, `data-action="close-student-modal"` | `students.js` |
| *(Chuông thông báo — port từ `origin/huuandev`)* | `data-announcement-toggle`, `data-announcement-id="..."`, `data-action="close-announcement-modal"` | `announcements.js` |
| *(CMS `site_settings` — `FR-016`)* | `data-site-field="..."`, `data-site-img="..."`, `data-site-href="..."` | `site-settings.js` |
| `onclick="filterNews('...')"` | `data-news-filter="..."` | `news-events.js` |
| `onclick="openChatbox()" / "toggleChatbox()" / "resetChat()" / "showAllFaqMenu()"` | `data-chat-action="..."` | `chatbox.js` |
| `onclick="openFacilityLightbox(...)"` | `data-lightbox-src`, `data-lightbox-title`, `data-lightbox-desc` | `lightbox.js` |

## Nguồn và phạm vi
- **Đặc tả gốc:** [../02_REQUIREMENTS.md](../02_REQUIREMENTS.md) (`FR-001`–`FR-006`, `FR-013`), [../03_DESIGN.md](../03_DESIGN.md).
- **Căn cứ khảo sát:** `index.html` (inline handlers & `<script>` cuối file), `js/pages/home.page.js`.
- **Trạng thái:** `DRAFT`.
