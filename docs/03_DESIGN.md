# Khảo sát và thiết kế

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Khảo sát và thiết kế (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:40+07:00 |
| Updated by | builder-shared |
| Phạm vi | Khảo sát hiện trạng và thiết kế kiến trúc mục tiêu **Vite MPA + Tailwind CSS build + `motion` + Supabase** cho `web-ABC` (`DRAFT`) |

## Khảo sát dự án hiện có
- **Cấu trúc và luồng xử lý hiện tại:**
  - `index.html` (1.527 dòng): nạp `@supabase/supabase-js@2`, Tailwind Play CDN, Google Fonts, Font Awesome, `js/config/env.js`, `js/pages/home.page.js` (không nạp `js/api/*.js`), cộng 1 đoạn `<script>` inline cho `facility-lightbox`.
  - `admin.html` (492 dòng): nạp `env.js`, `js/api/{auth,media,news,teachers}.api.js`, `js/pages/admin.page.js`.
  - `js/pages/home.page.js` (1.642 dòng): trộn dữ liệu tĩnh, render HTML, gọi trực tiếp `supabaseClient`, chatbox, 3 lớp kiểm tra SĐT và gửi lead Google Apps Script (`mode: 'no-cors'`).
  - `js/pages/admin.page.js` (797 dòng): trộn Auth/MFA, thống kê, CRUD tin tức/giáo viên, preview modal, backup JSON.
- **Lỗ hổng & nợ kỹ thuật đã xác nhận:**
  1. **XSS / Injection:** chèn thẳng text DB/người dùng vào `innerHTML` không qua `escapeHtml`; nút xóa nối chuỗi `onclick="deletePost(${id}, '${file_path}')"`.
  2. **Rơi lead âm thầm:** Google Apps Script gửi với `mode: 'no-cors'` → client không biết gửi thành công hay lỗi.
  3. **Bảo mật backend/repo:** `backend/schema.sql` trống (0 byte) chưa kiểm chứng RLS `aal2`; `README.md` cũ từng ghi mật khẩu Gmail plaintext; Cloudinary dùng unsigned upload preset.
  4. **Hiệu năng & kiến trúc:** Tailwind Play CDN gây chậm/chớp giao diện; `index.html` chưa dùng `js/api/`; `admin.page.js` lặp 3 hàm preview giáo viên (dòng 674–730 và 736–797); `home.page.js` có code chết (`openNewPostModal`, `new-post-form`); `video/videotestapp.zip` (~81 MB) nằm trong repo.

## Thiết kế đề xuất — Vite MPA + Tailwind CSS + Motion + Supabase
- **Mô hình:** **Vite Multi-Page App (MPA)** tạo ra **2 bundle tĩnh tách biệt hoàn toàn** trong 1 repo:
  - Entry 1 (`index.html` → `/`): **Trang chủ công khai**, chỉ đọc (`SELECT`) + gửi `INSERT` lead; **0 dòng code quản trị**.
  - Entry 2 (`admin.html` → `/admin`): **Trang quản trị CMS**, bắt buộc Supabase Auth + MFA `aal2`.
  - **CSS & Animation:** Thay Tailwind Play CDN bằng **Tailwind CSS build** (`src/shared/styles/main.css`) + thư viện **`motion`** (vanilla JS ~4 KB, tôn trọng `prefers-reduced-motion`).
  - **Không dùng Rust backend** (chốt theo mục tiêu nhanh, gọn, 0đ hosting, dễ bàn giao cho trung tâm).
- **Cấu trúc mã nguồn mục tiêu (`src/`):**
  - `src/shared/`: `config/env.js`, `api/{supabase.client,auth,news,teachers,media,leads}.api.js`, `data/{programs,faq,fallback-news,fallback-teachers}.data.js`, `utils/{dom,phone,date,media-url,device}.js`, `styles/main.css`.
  - `src/public/`: `main.js`, `navbar.js`, `programs.js`, `teachers.js`, `news-events.js`, `chatbox.js`, `lead-form.js`, `lightbox.js`, `animations.js`.
  - `src/admin/`: `main.js`, `auth-mfa.js`, `stats.js`, `news-events-manager.js`, `teacher-manager.js`, `leads-manager.js`, `preview-modal.js`, `backup.js`.
- **Sự kiện UI & Chống XSS:** Chuyển toàn bộ inline `onclick` / `onchange` sang `addEventListener` / `data-*` event delegation; bắt buộc dùng `escapeHtml()` trước khi chèn dữ liệu DB hoặc input người dùng vào template.
- **Sơ đồ kiến trúc:**

```mermaid
flowchart TD
    subgraph Build["Vite MPA Build (2 bundle tách biệt)"]
        IDX["Entry 1: index.html\n(/) Public"] --> PUB["src/public/*\nnavbar, programs, teachers, news-events,\nchatbox, lead-form, lightbox, animations"]
        ADM["Entry 2: admin.html\n(/admin) CMS"] --> CMS["src/admin/*\nauth-mfa, stats, news-events-manager,\nteacher-manager, leads-manager, preview, backup"]
    end

    PUB --> SHARED["src/shared/*\nconfig, api, data, utils, styles (Tailwind + motion)"]
    CMS --> SHARED

    subgraph Cloud["Dịch vụ đám mây"]
        SUPA["Supabase\n(Auth MFA aal2, news_posts, teachers, leads, Storage news-media)"]
        CLD["Cloudinary\n(Video Upload - khóa preset)"]
    end

    SHARED --> SUPA
    SHARED --> CLD
```

- **Hợp đồng dữ liệu Supabase (tóm tắt — chi tiết ở [database/schema.md](database/schema.md)):**
  - `news_posts` *(mở rộng)*: giữ nguyên các cột cũ + thêm `status` (`draft` | `published` | `ended`), `event_date` (nullable), `location` (nullable), `is_featured` (boolean).
  - `teachers`: giữ nguyên hợp đồng hiện tại (`sort_order` tăng dần, `created_at` giảm dần).
  - `leads` *(bảng mới)*: `id`, `parent_name`, `parent_phone`, `program`, `source`, `status` (`new` | `contacted` | `enrolled`), `note`, `created_at`.
  - Storage bucket `news-media`: đọc công khai; ghi/xóa chỉ cho session `aal2`.
  - RPC `get_system_stats()`: `{ storage_bytes, db_bytes, total_posts, su_kien_count, khai_giang_count, chia_se_count }`.
- **Xử lý lỗi, quyền truy cập & SEO:**
  - Public `/` chỉ đọc `news_posts` có `status IN ('published', 'ended')` và `teachers`; hiện **skeleton loading** khi chờ DB và fallback về dữ liệu mẫu khi lỗi mạng.
  - Public `/` gửi lead trực tiếp vào bảng `leads` (`anon` chỉ được `INSERT` qua RLS có kiểm tra SĐT), nhận phản hồi thật thay cho `no-cors`.
  - Admin `/admin` yêu cầu MFA `aal2` ở cả giao diện và RLS phía Supabase (kể cả quyền đọc/sửa/xóa `leads`).
  - `index.html` bổ sung `<meta name="description">` và Open Graph (`og:*`) để chia sẻ link đẹp qua Zalo/Facebook.

## Cây thư mục và ranh giới
Code chỉ được nằm trong các thư mục khai báo ở đây; `scripts/check_provenance.py` chặn file nằm ngoài.
Ô đầu là đường dẫn trong dấu backtick, kết thúc bằng `/`.

| Thư mục | Trách nhiệm | Được phụ thuộc vào |
| --- | --- | --- |
| `./` | File entry & cấu hình gốc repo (`index.html`, `admin.html`, `vite.config.js`) | `src/public/`, `src/admin/`, `src/shared/` |
| `src/shared/` | Cấu hình (`config/`), API duy nhất (`api/`), dữ liệu tĩnh (`data/`), helper thuần (`utils/`), CSS Tailwind build (`styles/`) | Không phụ thuộc `src/public/` hay `src/admin/` |
| `src/public/` | Logic & UI animation cho trang chủ công khai `/` (`index.html`), 0 code quản trị | `src/shared/` |
| `src/admin/` | Logic quản trị CMS `/admin` (`admin.html`), yêu cầu MFA `aal2` | `src/shared/` |
| `backend/` | File SQL tham chiếu schema, RLS `aal2`, storage policy & RPC | Độc lập |
| `tests/` | Kiểm thử đơn vị (Node `--test`) cho helper và logic thuần | `src/shared/` |
| `scripts/` | Script kiểm tra tài liệu, truy vết nguồn gốc và đồng bộ skills | Độc lập |

*Lưu ý: `images/` và `video/` chứa media tĩnh. Thư mục legacy `js/` đã được gỡ bỏ sau khi migrate sang `src/`.*

## Quyết định thiết kế
| Mã | Quyết định | Vì sao | Lựa chọn khác và đánh đổi | Trạng thái |
| --- | --- | --- | --- | --- |
| DEC-001 | Chọn **Vite MPA + Tailwind CSS build + `motion`** | Tách sạch 2 bundle `/` và `/admin`, CSS build gọn (bỏ Play CDN), animation mượt, vẫn deploy 0đ lên Cloudflare/GitHub Pages; **không cần Rust backend** | Zero-build CDN (chậm/chớp CSS); React/Next.js hoặc Rust Axum (quá phức tạp & tốn chi phí vận hành cho nhu cầu hiện tại) | **Đã chốt** *(2026-12-23)* |
| DEC-002 | Áp dụng bộ chuẩn `Vibe Coding` (Lite Mode) | Có sẵn `check_docs.py`, `check_provenance.py`, skills và hook để kiểm soát thay đổi | Audit Mode (`changes/` mỗi commit): nặng hơn mức cần thiết | Đề xuất |
| DEC-003 | Dùng chung `src/shared/` cho cả `/` và `/admin`; bundle Public không chứa code Admin | Loại bỏ tình trạng gọi Supabase 2 kiểu, đồng nhất validate SĐT & `media-url`, giữ `/` nhẹ và an toàn | Nhân đôi logic ở 2 trang: dễ lệch và sinh lỗi | Đề xuất |
| DEC-004 | Chuyển inline `onclick`/`onchange` sang `addEventListener` / `data-*` + `escapeHtml()` | Chặn XSS/injection khi render HTML từ DB hoặc chatbox; tương thích sạch với ES Modules | Gắn `window.*` và nối chuỗi HTML: rủi ro XSS cao | Đề xuất |
| DEC-005 | Mở rộng bảng `news_posts` (`status`, `event_date`, `location`, `is_featured`) | Hỗ trợ đầy đủ bài nháp & sự kiện mà giữ tương thích dữ liệu hiện hữu, không cần migrate phức tạp | Tách bảng `events` riêng: sạch hơn khi quy mô rất lớn nhưng dư thừa ở giai đoạn này | **Đã chốt** *(2026-12-23)* |
| DEC-006 | Lưu lead chính vào bảng Supabase `leads` thay cho Google Apps Script `no-cors` | Nhận phản hồi thành công/thất bại thật (hết rơi lead), quản lý & xuất CSV ngay trong `/admin` | Chỉ dùng Google Sheets `no-cors`: không phát hiện được lỗi mất lead | **Đã chốt** *(2026-12-23)* |

## Rủi ro kỹ thuật (Technical Risks)
| Rủi ro | Mức ảnh hưởng | Cách kiểm chứng / giảm thiểu |
| --- | --- | --- |
| Chưa có `backend/schema.sql` nên có thể lệch kiểu cột `id` (`uuid` vs `bigint`) hoặc RLS hiện hữu | Cao | HoangDang kiểm tra schema thật trên Supabase Dashboard trước khi chạy SQL ở `TASK-001` |
| Sai chính sách RLS trên `leads` có thể làm lộ SĐT phụ huynh ra công khai | Cao | Khóa `leads`: `anon` chỉ `INSERT`, **cấm** `anon` `SELECT`; chỉ `aal2` mới `SELECT`/`UPDATE`/`DELETE` |
| Lộ thông tin tài khoản nếu lịch sử Git còn mật khẩu Gmail cũ | Cao | Đổi mật khẩu ngay và rà lịch sử commit (`TASK-006`) |
| Cloudinary unsigned preset bị lợi dụng spam upload | Trung bình | Khóa restriction định dạng/dung lượng/folder trên Cloudinary Dashboard (`TASK-006`) |
| Sai sót khi chuyển inline `onclick` sang `data-*` khi migrate sang Vite MPA | Trung bình | Kiểm tra từng luồng `AC-001`–`AC-009` sau `vite build` (`TASK-005`) |

## Điểm cần người phụ trách kiểm tra
- [ ] `02_REQUIREMENTS.md` đã bao quát đúng nhu cầu Bài viết/Sự kiện, Leads CRM và Animation.
- [ ] Bảng *Cây thư mục và ranh giới* phù hợp cấu trúc Vite MPA mong muốn.
- [ ] Xác nhận kiểu khóa chính `id` (`uuid` hay `bigint`/`serial`) của bảng Supabase hiện tại.
- [ ] Xác nhận giữ hay bỏ hẳn webhook Google Apps Script sau khi chuyển sang bảng `leads`.

## Tài liệu thiết kế chi tiết
- Tầng lõi dùng chung (`src/shared/`): [architecture/shared-core.md](architecture/shared-core.md)
- Module trang chủ (`src/public/`): [architecture/home-modules.md](architecture/home-modules.md)
- Module quản trị (`src/admin/`): [architecture/admin-modules.md](architecture/admin-modules.md)
- Schema Supabase & RLS (`news_posts` mở rộng, `teachers`, `leads`): [database/schema.md](database/schema.md)
- Dịch vụ tích hợp ngoài: [database/integrations.md](database/integrations.md)

## Nguồn và phạm vi
- **Đặc tả gốc (khảo sát):** Cấu trúc và mã nguồn hiện có của `web-ABC` (đọc ngày 2026-12-23).
- **Quyết định đã chốt (2026-12-23):** HoangDang chọn **Vite MPA + Tailwind CSS build + `motion` + Supabase** (không dùng Rust), mở rộng `news_posts` và thêm bảng `leads`.
- **Trạng thái:** `DRAFT` — chưa áp dụng sửa đổi code.
