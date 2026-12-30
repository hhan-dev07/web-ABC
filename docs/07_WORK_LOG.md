# Nhật ký và thói quen

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Nhật ký và thói quen (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-30T07:24+07:00 |
| Updated by | HoangDang |
| Phạm vi | Nhật ký ngắn gọn các buổi làm việc và bàn giao ngữ cảnh (Chế độ Lite) |

## Buổi 2026-12-30 — Port UI mới từ `origin/huuandev` (`f542032`)
- **Phạm vi:** Import `images/lehoi.jpg`; hợp nhất CSS + token màu ấm từ `huuandev` vào `src/shared/styles/main.css`; chuyển đổi `origin/huuandev:index.html` sang Vite MPA `index.html` (0 CDN, 0 inline handler, 0 link `news.html`/`teacher.html`, giữ hooks `data-site-href`/`data-site-field` cho `FR-016` & `scroll-progress-bar`); cập nhật `src/shared/data/programs.data.js` (`fullFrame: true`) và `src/public/{programs,students,teachers,news-events,announcements,chatbox,lightbox,site-settings,navbar,main}.js` (bổ sung Sổ Vàng lật trang, vòng ảnh Hero 10 ảnh, Bảng vàng ruy-băng, overlay giáo viên mobile/hover).
- **Bảo toàn:** Giữ nguyên toàn bộ thay đổi chưa commit của `FR-016` (`site_settings` CMS), `admin.html`, `src/admin/**` và `backend/schema.sql`.
- **Kiểm chứng (`VERIFY-009`):** `npm test` (`51/51 PASS`), `npm run build` (`2.14s`, `NO_ADMIN_LEAKS`), Playwright `/` (`1440×900` & `390×844`) và `/admin.html` PASS (0 lỗi JS, 0 overflow, 0 inline handler). Chưa commit/push.

## Buổi 2026-12-23 (Đợt 2) — Triển khai Tasks 1–5 bằng 5 Subagent độc lập
- **Đầu việc:** `TASK-001`–`TASK-005` (`runs/2026-12-23/02_vite_mpa_build/EXEC.md`)
- **Kết quả:** Dựng hoàn chỉnh Vite MPA (`src/shared/`, `src/public/`, `src/admin/`), `backend/schema.sql`, gỡ legacy `js/`, viết 32 unit tests, đăng ký 42 file trong `docs/provenance.json`, chạy QA Playwright + Review độc lập và sửa hết 3 lỗi P1 + các P2 chính.
- **Bằng chứng kiểm tra:** `npm test` (32/32 PASS), `npm run build` (exit 0, 1.08s), `check_provenance.py` (`PASS — 0 lỗi`), Playwright `/` & `/admin.html` PASS.
- **Chưa làm (Task 6 — HoangDang tự thực hiện):** Chạy `schema.sql` trên Supabase (sau khi check kiểu `id` + `pg_policies` cũ), đổi mật khẩu Gmail cũ, khóa Cloudinary preset, xử lý `video/videotestapp.zip`, deploy `dist/`.
- **Cập nhật Motion UI (08:53):** Nâng cấp `src/public/animations.js` (kèm hooks ở `index.html`, `main.css`, `programs.js`, `teachers.js`, `news-events.js`, `chatbox.js`) theo presets `motion.dev/ui` bằng gói `motion` v12 vanilla JS sẵn có (scroll progress bar, parallax badge `10.000+`, number counter, bento stagger reveal, spring hover/press, card cascade, chat popover & message enter). Verified: `npm test` 32/32, `npm run build` 972ms, Playwright scroll/counter/reducedMotion PASS (0 JS runtime error).

## Buổi 2026-12-29 (Đợt 2) — Clean code + CMS **Cài đặt Trang** (`site_settings`)
- **Clean code (đã commit 3 commit trên `develop`):** `231e01e` (`shared`), `6dcb4b1` (`admin`), `0f56020` (`public`) — gom helper Supabase/Storage/DOM, bỏ code lặp, `44/44 PASS`.
- **CMS không cần code (`FR-016` / `AC-012`):** Thêm bảng `site_settings` trong `backend/schema.sql`, `src/shared/{data/site-settings.data,api/site-settings.api}.js`, `src/public/site-settings.js`, `src/admin/site-settings-manager.js`, `tests/site-settings.test.js`; cập nhật `index.html`, `admin.html` (tab thứ 6 **Cài đặt Trang** với 4 sub-tab), `src/public/{main,navbar,programs,chatbox}.js`, `src/admin/{main,backup}.js`.
- **Kiểm chứng (`VERIFY-008`):** `npm test` (`51/51 PASS`), `npm run build` (`970ms`, `NO_ADMIN_LEAKS`), Playwright `/` & `/admin.html` PASS (chờ chạy `backend/schema.sql` tạo `site_settings`).

## Buổi 2026-12-29 — Gỡ kẹt merge & port chọn lọc `origin/huuandev`
- **Nguyên nhân lỗi merge:** `origin/huuandev` (`dc14034`, 10 commit mới) đi trên kiến trúc `js/` cũ nên kẹt 15 file xung đột khi merge thẳng vào `develop` (Vite MPA).
- **Xử lý:** `git merge --abort`, rồi port sạch sang Vite MPA: 5 ảnh mới (`THCS.jpg`, `THPT.jpg`, `aoquocki.jpg`, `chupvoibacho.jpg`, `trong-dong.jpg`), `robots.txt` (copy vào `dist/`), bảng `announcements` + `teachers` mở rộng (`quote`, `highlights`, `gallery_images`, `is_pinned`) + `GRANT` / `NOTIFY pgrst` trong `backend/schema.sql`, chuông thông báo trên navbar, ghim giáo viên & modal chi tiết (`quote`, `highlights`), bỏ thông tin học phí ở FAQ/chatbox (còn 9 FAQ), tab thứ 5 trong `/admin` (**Thông báo sự kiện**) và `tests/huuandev-port.test.js`.
- **Kiểm chứng (`VERIFY-007`):** `npm test` (`41/41 PASS`), `npm run build` (`784ms`, `NO_ADMIN_LEAKS`), Playwright `/` & `/admin.html` PASS (đã sửa lỗi tràn ngang header mobile `392→384`), `check_provenance.py` & `check_docs.py` exit `0`.

## Buổi 2026-12-24 (Đợt 2) — Port Hall of Fame (`top_students`) & merge `origin/huuan`
- **Phạm vi:** Cập nhật `docs/` (`FR-014`/`AC-010`, `schema.md`, `architecture/*.md`), đồng bộ `backend/schema.sql` (`bigint`, email whitelist admin, DROP policy cũ, bảng `top_students`), thêm `src/shared/api/students.api.js`, `src/shared/data/fallback-students.data.js`, `src/public/students.js`, `src/admin/student-manager.js`, `tests/students.test.js`, cập nhật `index.html`, `admin.html`, `src/{public,admin}/main.js`, `src/admin/{stats,backup}.js`, `.gitignore` & `scripts/check_provenance.py` (bỏ qua `.vite/`).
- **Kiểm chứng:** `npm test` (`36/36 PASS`), `npm run build` (`1.08s`, `NO_ADMIN_LEAKS`), Playwright `/` & `/admin.html` (`:3001`) PASS (chờ migrate `news_posts` & `top_students` trên Supabase thật), `check_provenance.py` & `check_docs.py` exit `0`.

## Buổi 2026-12-24 — Thiết kế lại UI/UX trang chủ (`Warm Academic Editorial`)
- **Phạm vi:** `index.html`, `src/shared/styles/main.css`, `src/public/{programs,teachers,news-events,chatbox,navbar,animations}.js` (giữ nguyên `admin.html`, `src/admin/`, `backend/`, `tests/`).
- **Thay đổi chính:** Đổi typography sang **`Lora` (serif) + `Be Vietnam Pro`**, bảng màu giấy kem `#FAF8F4` + mực espresso `#1E1510` + nhấn đất nung `#C2410C` (bỏ hộp lồng 4 lớp, emoji thừa, viền vàng gắt), dựng Hero tạp chí 2 ảnh thật + parallax, 3 cột phương pháp thoáng, timeline 4 bước tối giản, bảng vàng typography-led + counter (`120+`, `94%`, `99%`, `45+`), khu Cơ sở vật chất & Đăng ký nền espresso sang trọng.
- **Kiểm chứng:** `npm test` (`32/32 PASS`), `npm run build` (`830ms`, `index.html` gọn từ `106.4 → 81.4 kB`, CSS `75.8 → 63.0 kB`), kiểm tra ảnh chụp Playwright thật (`1440×900` & `390×844`) và sửa lỗi caption Hero đè ảnh nhỏ + nút Zalo lặp trên mobile. Chưa commit (chờ HoangDang duyệt giao diện).

## Buổi 2026-12-23 (Đợt 1) — Dựng khung tài liệu & chốt kiến trúc Vite MPA
- **Đầu việc:** `TASK-000` (chỉ tài liệu & skills, **không chỉnh code hay tạo `package.json`**)
- **Kết quả / thay đổi chính:**
  - Khảo sát toàn bộ kiến trúc hiện tại của `web-ABC` (`index.html`, `admin.html`, `js/**`, `backend/schema.sql`, `README.md`, `HUONG-DAN-ADMIN.md`).
  - Cài bộ kit `Vibe Coding` (19 skills, `.githooks/pre-commit`, `scripts/`) ở chế độ **Lite**.
  - Tổ chức toàn bộ tài liệu trực tiếp dưới `docs/` (không dùng `workflow/`): bộ cốt lõi `STATUS.md` + `00`–`09`, chia chi tiết `docs/architecture/`, `docs/database/`, `docs/operations/`, kèm `docs/guides/` và `docs/templates/`.
  - Cập nhật `scripts/check_docs.py`, `scripts/check_provenance.py`, `AGENTS.md`, `rules/DOCS.md`, `skills/vibe-coding/SKILL.md` sang đường dẫn `docs/` và đồng bộ lại skills.
  - Tạo kế hoạch tác nghiệp đầu tiên tại `runs/2026-12-23/01_docs_and_architecture/PLAN.md`.
  - Viết lại `README.md` gọn sạch, loại bỏ dòng ghi chú mật khẩu Gmail plaintext.
  - **Cập nhật 08:20:** Sau khi trao đổi về lỗ hổng bảo mật, nhu cầu tách riêng `/admin` + đăng/sửa sự kiện + không dùng Rust cho dự án thật của trung tâm, đã cập nhật toàn bộ `docs/`, `README.md` và `PLAN.md` sang kiến trúc chốt **Vite MPA (`/` + `/admin`) + Tailwind CSS build + `motion` + Supabase (`news_posts` mở rộng 4 cột + bảng `leads`)**. Kiểm tra thêm `npm --version` (`11.20.0`).
- **Lần sửa:** Chế độ Lite (không tạo `changes/`; theo dõi bằng `runs/` + `07_WORK_LOG.md`).
- **Bằng chứng kiểm tra:** Xem chi tiết kết quả chạy lệnh mới nhất tại [06_VERIFICATION.md](06_VERIFICATION.md).
- **Điều chưa hiểu / chưa xác minh:** Kiểu `id` (`uuid` vs `bigint`/`serial`) của bảng Supabase thật; nội dung thật của RPC `get_system_stats()`; tình trạng sử dụng file `video/videotestapp.zip` (~81 MB).
- **Bước tiếp theo:**
  1. HoangDang rà soát & duyệt `docs/01_DEFINE.md`, `02_REQUIREMENTS.md`, `03_DESIGN.md`, `04_BREAKDOWN.md` và `PLAN.md`.
  2. HoangDang đổi mật khẩu tài khoản Gmail từng ghi plaintext trong `README.md` cũ.
  3. Khi duyệt xong, triển khai lần lượt `TASK-001` -> `TASK-005` (mỗi task 1 lần kiểm chứng).

## Khi tiếp tục với AI
- Đọc `AGENTS.md` + `docs/STATUS.md` trước tiên.
- Chỉ mở các mục liên quan trong `01_DEFINE.md`, `02_REQUIREMENTS.md`, `03_DESIGN.md`, `04_BREAKDOWN.md`.

## Nguồn và phạm vi
- **Đặc tả gốc:** Bộ mẫu `Vibe Coding` (`docs/07_WORK_LOG.md`).
- **Quyết định bổ sung:** Tóm tắt buổi làm việc 2026-12-23.
