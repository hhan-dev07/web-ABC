# EXEC — Triển khai Local Vite MPA (`web-ABC`, Tasks 1–5)

- **Ngày:** 2026-12-23 | **Trạng thái:** `Đã triển khai, chưa xác minh` *(chờ HoangDang review & test trực tiếp với Supabase thật sau Task 6)*
- **Subagents:** `builder-shared`, `builder-public`, `builder-admin`, `qa-tester`, `independent-reviewer` (chỉ đọc).

## 1. Các thay đổi chính
- **Task 1 (`builder-shared`):** `package.json`, `vite.config.js` (2 entry MPA + `copyStaticMediaPlugin` bỏ `*.zip`), `.env.example`, `.env` (gitignored), `.gitignore`, 17 file `src/shared/` (`config`, `api` gồm `LeadsAPI`, `data`, `utils` gồm `escapeHtml` + `normalizeVNPhone`, `styles/main.css` Tailwind v4 + `prefers-reduced-motion`).
- **Task 2 (`builder-public`):** `index.html` (SEO/OG, favicon, bỏ CDN & inline `on*=`) + 9 module `src/public/` (`motion` v12 animation, skeleton loading, badge sự kiện, chatbox an toàn XSS, `lead-form.js` gửi Supabase `leads`).
- **Task 3 (`builder-shared`):** `backend/schema.sql` (`news_posts` +4 cột, `teachers`, `leads` với check SĐT/dài/note, pre-flight `pg_policies`, RLS `aal2`, Storage `news-media`, RPC `get_system_stats()` khóa `aal2`).
- **Task 4 (`builder-admin`):** `admin.html` (bỏ thẻ `</div></div>` thừa, favicon, `autocomplete`, Tab Leads) + 8 module `src/admin/` (xóa preview trùng, xóa Storage **sau** DB thành công, `listFactors` error check, `qr_code` validation, CSV UTF-8 BOM + chống formula injection, backup JSON).
- **Task 5 (Coordinator + QA):** Xóa legacy `js/`, tạo 4 file unit test `tests/*.test.js`, đăng ký **42 file** vào `docs/provenance.json`.

## 2. Kết quả sửa lỗi sau Independent Review & QA
- **P1-1** (`leads.api.js`): Trung hòa formula prefix (`=`, `+`, `-`, `@`, `\t`, `\r`) trước RFC-4180 quoting.
- **P1-2** (`news-events-manager.js`, `teacher-manager.js`): Chuyển sang xóa Storage **chỉ sau khi** DB `update`/`delete` thành công + dọn file mồ côi khi lỗi DB.
- **P1-3** (`backend/schema.sql`): Bổ sung cảnh báo & truy vấn `pg_policies` kiểm tra RLS policy cũ trước khi chạy trên Supabase thật.
- **P2 đã xử lý:** Dừng video khi đóng news modal (`news-events.js`), chặn bắt nhầm `550.000`/`2026` là SĐT (`chatbox.js`), bỏ flash opacity scroll-reveal (`animations.js`), `listFactors()` error + `qr_code` regex (`auth-mfa.js`), `sort_order=0` (`teacher-manager.js`), `try/catch` (`backup.js`), Cloudinary `encodeURIComponent` + safe JSON parse (`media.api.js`), siết `leads` RLS + `maxlength="120"`, favicon `/assets/logo-*.jpg`, `tel:0903932858`, `autocomplete="current-password"`.

## 3. Bằng chứng chạy lệnh thật
| Lệnh | Kết quả |
| --- | --- |
| `npm test` | `32/32 PASS` (`8 suites`, `0 fail`, `151.9ms`, exit `0`) |
| `npm run build` | `363 modules transformed`, `1.08s`, exit `0`; `dist/video/` không có `*.zip`; bundle `/` sạch symbol admin |
| Playwright `/` | 0 JS runtime error, không còn 404 favicon, OG tags đủ, tabs/modals/lightbox/modal-teardown/chatbox fee vs `09123`/lead block/`reducedMotion` PASS (chỉ có 1 HTTP 400 dự kiến từ Supabase chưa migrate, fallback 200) |
| Playwright `/admin.html` | 0 errors, 0 warnings; `#login-section` hiện, `#dashboard-section` ẩn (`aal2` gate) |
| `python scripts/check_provenance.py` | `PASS — 0 lỗi, 0 cảnh báo` (exit `0`) |

## 4. Chưa làm / Thuộc Task 6 (HoangDang tự xử lý)
- Chạy `backend/schema.sql` trên Supabase (nhớ kiểm tra kiểu `id` & `pg_policies` cũ trước).
- Đổi mật khẩu Gmail từng lộ ở `README.md` cũ (+ rà Git history), khóa restriction Cloudinary Upload Preset, quyết định giữ/xóa `video/videotestapp.zip` (~81 MB), cập nhật `og:image` sang URL `https://` tuyệt đối khi deploy.
- Test end-to-end với DB thật: gửi lead hợp lệ, đăng nhập MFA `aal2` CRUD bài viết/sự kiện & mở CSV trên Excel.

## 5. Cập nhật Motion UI Animations (`motion` v12)
- Nâng cấp `src/public/animations.js` theo ngôn ngữ & spring presets của `motion.dev/ui` (`snap`, `ui`, `gentle`, `counter`) bằng gói `motion` vanilla JS đã cài sẵn (không thêm dependency React/trả phí).
- Bổ sung: thanh tiến độ cuộn (`#scroll-progress-bar` qua `scroll()`), parallax nhẹ cho floating badge `10.000+`, đếm số tăng dần `10.000+`, stagger bento reveal (`[data-reveal-group]`), `hover()`/`press()` spring gestures, cascade thẻ giáo viên/tin tức sau khi lọc, pop-in chatbox & từng tin nhắn, tất cả tôn trọng `prefers-reduced-motion`.
- Dọn CSS `.scroll-progress-bar` (ẩn khi bật `prefers-reduced-motion`) và bỏ class `animate-fade-up` trùng ở chatbox để tránh xung đột với Motion.
- Bằng chứng: `npm test` (`32/32 PASS`, `129.4ms`), `npm run build` (`972ms`, exit 0, bundle `/` sạch symbol admin), `check_provenance.py` (`PASS — 0 lỗi`), `check_docs.py` (`sạch (docs)`), Playwright xác nhận `scaleX` đổi `0 → 0.0938` khi cuộn, counter `"10.000+"`, tab/filter/chatbox/modal hoạt động, `reducedMotion` ẩn thanh tiến độ, 0 lỗi JS runtime.
