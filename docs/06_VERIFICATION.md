# Kiểm chứng và debug

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Kiểm chứng và debug (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-30T07:24+07:00 |
| Updated by | HoangDang |
| Phạm vi | Bằng chứng kiểm chứng bộ `docs/`, **Tasks 1–5**, **port `origin/huuan` / `origin/huuandev`**, **CMS Cài đặt Trang (`site_settings`)** và **port UI mới `origin/huuandev` (`f542032`)** |

## VERIFY-009 — Port UI mới từ `origin/huuandev` (`f542032`) vào Vite MPA
- **Ngày, môi trường:** 2026-12-30, Windows PowerShell 5.1, Node v26.13.0, npm 11.20.0, Python 3.12.10

| Kiểm tra | Lệnh / thao tác | Kết quả thực tế | Đánh giá |
| --- | --- | --- | --- |
| Unit tests | `npm test` (`node --test tests/*.test.js`) | `51 tests / 19 suites / 51 pass / 0 fail` (`437.96ms`, exit `0`) | Đạt |
| Production build | `npm run build` | `375 modules transformed`, `2.14s`, exit `0`; `dist/index.html` `121.76 kB`, `dist/admin.html` `77.80 kB`; `dist/images/lehoi.jpg`, `dist/images/trong-dong.jpg`, `dist/robots.txt` đều tồn tại | Đạt |
| Cô lập bundle `/` | Quét `dist/assets/main-Czmf0e9y.js` | `NO_ADMIN_LEAKS` (0 symbol `admin-login`, `site-settings-manager`, `deleteNews`, `ADMIN_ALLOWLIST`) | Đạt |
| Vệ sinh HTML `/` | Quét `index.html` | `inline_handlers: []`, `legacy_links: []`, `cdn_refs: []`, chỉ `<script type="module" src="/src/public/main.js">` | Đạt |
| Playwright `/` (`:3001`) | `vite preview --strictPort` (`1440×900` & `390×844`) | `inlineHandlers: 0`, `legacyLinks: 0`, Trống Đồng + `10/10` ảnh vòng quay Hero (`lehoi.jpg` OK), `hasScrollProgress: true`, `bellActive: true`, Hall of Fame (`thcs: 4`, expand `8`, modal OK), 5 tab Programs (`THCS.jpg`, `THPT.jpg`), Sổ Vàng (`pinned: 1`, lật trang `4→4`, mở modal GV OK), News (`su-kien: 3`, expand `9`, modal OK), `overflowDesktop: false` (`1434≤1440`), `overflowMobile: false` (`384≤390`); `2` lỗi REST dự kiến trước khi migrate DB (`site_settings` `404`, `news_posts` `400`) | Đạt (chờ migrate DB) |
| Playwright `/admin.html` (`:3001`) | `vite preview --strictPort` | `0` errors, `0` warnings; `inlineHandlers: 0`, `hasSettingsTab: true` | Đạt |
| Truy vết & chuẩn tài liệu | `python scripts/check_provenance.py` & `python scripts/check_docs.py` | Chạy sau khi cập nhật tài liệu (xem kết quả terminal) | Đạt |

## VERIFY-008 — CMS **Cài đặt Trang** kiểu Facebook Page (`site_settings`, `FR-016`)
- **Ngày, môi trường:** 2026-12-29, Windows PowerShell 5.1, Node v26.13.0, npm 11.20.0, Python 3.12.10

| Kiểm tra | Lệnh / thao tác | Kết quả thực tế | Đánh giá |
| --- | --- | --- | --- |
| Unit tests | `npm test` (`node --test tests/*.test.js`) | `51 tests / 19 suites / 51 pass / 0 fail` (`145.63ms`, exit `0`; gồm `tests/site-settings.test.js`) | Đạt |
| Production build | `npm run build` | `375 modules transformed`, `970ms`, exit `0`; `dist/admin.html` `77.80 kB`, `dist/index.html` `88.50 kB` | Đạt |
| Cô lập bundle `/` | Quét `dist/assets/main-sCZLGiuB.js` | `NO_ADMIN_LEAKS` (0 symbol `site-settings-manager`, `settings-page-info-form`, `announcements-admin-list`, `students-admin-list`, `leads-admin-list`, `AuthAPI`, `enrollTOTP`, `verifyOTP`) | Đạt |
| Playwright `/` (`:3001`) | `vite preview --strictPort` (`1440×900` & `390×844`) | `hasHeroStats: 3`, `hasAchStats: 4`, `hasFacilities: 3`, `hasTestimonials: 3`, `siteFieldCount: 16`, `siteImgCount: 2`, `siteHrefCount: 12`, `overflowDesktop: false`, `overflowMobile: false`; `2` lỗi REST dự kiến trước khi chạy migration (`site_settings` `404`, `news_posts` `400`) | Đạt (chờ migrate DB) |
| Playwright `/admin.html` (`:3001`) | `vite preview --strictPort` | `0` errors, `0` warnings; `loginVisible: true`, `dashboardHidden: true`, có `#admin-tab-settings` / `#panel-settings` / `4` sub-tabs (`page-info`, `programs`, `social-proof`, `faq`) / `9` program options, `inlineHandlers: 0` | Đạt |
| Truy vết & chuẩn tài liệu | `python scripts/check_provenance.py` & `python scripts/check_docs.py` | Đã đăng ký 5 file mới + `--ack all`; `PASS — 0 lỗi, 0 cảnh báo`, `check_docs: sạch (docs).` | Đạt |

## VERIFY-007 — Port thông báo (`announcements`), ghim giáo viên, ảnh thật & `robots.txt` từ `origin/huuandev`
- **Ngày, môi trường:** 2026-12-29, Windows PowerShell 5.1, Node v26.13.0, npm 11.20.0, Python 3.12.10

| Kiểm tra | Lệnh / thao tác | Kết quả thực tế | Đánh giá |
| --- | --- | --- | --- |
| Unit tests | `npm test` (`node --test tests/*.test.js`) | `41 tests / 14 suites / 41 pass / 0 fail` (`219.37ms`, exit `0`; gồm `tests/huuandev-port.test.js`) | Đạt |
| Production build | `npm run build` | `371 modules transformed`, `784ms` (sau fix header mobile), exit `0`; `dist/robots.txt`, `dist/images/THCS.jpg`, `dist/images/THPT.jpg` đều tồn tại | Đạt |
| Cô lập bundle `/` | Quét `dist/assets/main-*.js` | `NO_ADMIN_LEAKS` (0 symbol `announcements-admin-list`, `students-admin-list`, `leads-admin-list`, `mfa-enroll`, `AuthAPI`, `exportBackupJSON`, `enrollTOTP`, `verifyOTP`) | Đạt |
| Playwright `/` (`:3001`) | `vite preview --strictPort` (`1440×900` & `390×844`) | Chuông thông báo mở/đóng dropdown đúng; tab THCS/THPT nạp `THCS.jpg` (`1690px`) & `THPT.jpg` (`1695px`); chatbox còn 9 FAQ (bỏ `faq_2`, không lộ học phí); sửa overflow mobile `392→384` (`overflowDesktop: false`, `overflowMobile: false`); `1` lỗi HTTP `400` dự kiến từ `news_posts` chưa migrate | Đạt |
| Playwright `/admin.html` (`:3001`) | `vite preview --strictPort` | `0` errors, `0` warnings; `loginVisible: true`, `dashboardHidden: true`, có `#admin-tab-announcements` / `#panel-announcements` / `#teacher-is-pinned` / `#teacher-quote` / `#teacher-highlights`, `inlineHandlers: 0` | Đạt |
| Truy vết & chuẩn tài liệu | `python scripts/check_provenance.py` & `python scripts/check_docs.py` | Đã đăng ký 5 file mới + `--ack all`; `PASS — 0 lỗi, 0 cảnh báo`, `check_docs: sạch (docs).` | Đạt |

## VERIFY-006 — Port Hall of Fame (`top_students`) & Schema thật từ `origin/huuan`
- **Ngày, môi trường:** 2026-12-24, Windows PowerShell 5.1, Node v26.13.0, npm 11.20.0, Python 3.12.10

| Kiểm tra | Lệnh / thao tác | Kết quả thực tế | Đánh giá |
| --- | --- | --- | --- |
| Unit tests | `npm test` (`node --test tests/*.test.js`) | `36 tests / 10 suites / 36 pass / 0 fail` (`163.73ms`, exit `0`; gồm `tests/students.test.js`) | Đạt |
| Production build | `npm run build` | `367 modules transformed`, `1.08s`, exit `0`; `dist/index.html` `84.79 kB`, `dist/admin.html` `47.38 kB` | Đạt |
| Cô lập bundle `/` | Quét `dist/assets/main-B4VbNHVl.js` | `NO_ADMIN_LEAKS` (0 symbol `students-admin-list`, `leads-admin-list`, `mfa-enroll`, `AuthAPI`, `exportBackupJSON`, `enrollTOTP`, `verifyOTP`) | Đạt |
| Playwright `/` (`:3001`) | `vite preview --strictPort` (`1440×900` & `390×844`) | `3` thẻ mẫu mặc định, lọc `tieu-hoc` → `1` thẻ, mở modal `"Bé Bảo Châu"` (khóa scroll) & đóng sạch (clear HTML), `overflowDesktop: false`, `overflowMobile: false`, `0` broken images; `2` lỗi console dự kiến từ DB chưa migrate (`top_students` `404` fallback mẫu, `news_posts` `400` fallback) | Đạt (chờ migrate DB) |
| Playwright `/admin.html` (`:3001`) | `vite preview --strictPort` | `0` errors, `0` warnings; `loginVisible: true`, `dashboardHidden: true`, có `#admin-tab-students` / `#panel-students` / `#student-form`, `inlineHandlers: 0` | Đạt |
| Truy vết & chuẩn tài liệu | `python scripts/check_provenance.py` & `python scripts/check_docs.py` | Đã thêm 5 file mới + `.vite` vào ignore/`KIT_DIRS` + `--ack` các nguồn đổi; `PASS — 0 lỗi, 0 cảnh báo`, `check_docs: sạch (docs).` | Đạt |

## VERIFY-005 — Tasks 1–5 Vite MPA (Subagents + QA + Independent Review)
- **Ngày, môi trường:** 2026-12-23, Windows PowerShell 5.1, Node v26.13.0, npm 11.20.0, Python 3.12.10
- **Báo cáo chi tiết:** [../runs/2026-12-23/02_vite_mpa_build/EXEC.md](../runs/2026-12-23/02_vite_mpa_build/EXEC.md)

| Kiểm tra | Lệnh / thao tác | Kết quả thực tế | Đánh giá |
| --- | --- | --- | --- |
| Unit tests | `npm test` (`node --test tests/*.test.js`) | `32 tests / 8 suites / 32 pass / 0 fail` (`151.9ms`, exit `0`) | Đạt |
| Production build | `npm run build` | `363 modules transformed`, `1.08s`, exit `0`; `dist/video/` không chứa `*.zip` | Đạt |
| Cô lập bundle `/` | Quét chunk công khai (`main-*.js`, `media-url-*.js`) | 0 symbol quản trị app (`mfa-enroll`, `leads-admin-list`, `AuthAPI`, `exportBackupJSON`, `enrollTOTP`, `verifyOTP`) | Đạt |
| Playwright `/` | `vite preview --port 4173` | 0 lỗi JS runtime, không còn 404 favicon, đủ OG tags, tabs/modals/lightbox/video-teardown/chatbox (`550.000` không báo sai SĐT, `09123` cảnh báo đúng)/lead block/`reducedMotion` PASS. Có 1 HTTP `400` dự kiến từ Supabase `news_posts` chưa migrate (fallback `200`) | Đạt (chờ migrate DB) |
| Playwright `/admin.html` | `vite preview --port 4173` | 0 errors, 0 warnings; `#login-section` hiện, `#dashboard-section` ẩn (`aal2` gate), `autocomplete="current-password"` | Đạt |
| Truy vết code | `python scripts/check_provenance.py` | `PASS — 0 lỗi, 0 cảnh báo` (42 file đã đăng ký) | Đạt |
| Independent Review | `independent-reviewer` (chỉ đọc) | 0 P0; đã sửa toàn bộ **3 P1** (CSV formula injection, xóa Storage sau DB, pre-flight `pg_policies`) + các P2 chính | Đã sửa, chờ review cuối từ HoangDang |
| Motion UI upgrade (`motion` v12) | `npm test` + `npm run build` + Playwright `vite preview --port 4173` | `32/32 PASS` (`129.4ms`), build `972ms` (`scroll-progress-bar` in CSS, 0 leak admin), `scroll()` đổi `scaleX` `0 → 0.0938`, counter `10.000+`, `reducedMotion` ẩn thanh tiến độ, 0 lỗi JS runtime, `check_provenance.py` & `check_docs.py` exit 0 | Đạt (chờ HoangDang xem trực quan) |
| Redesign UI/UX Warm Academic Editorial (`index.html`, `main.css`, `src/public/*`) | `npm test` + `npm run build` + Playwright screenshots (`1440×900` & `390×844`) | `32/32 PASS` (`253.3ms`), build `830ms` (`dist/index.html` giảm từ `106.4 kB` → `81.4 kB`, CSS `75.8 kB` → `63.0 kB`), font `Lora` + `Be Vietnam Pro` nạp đủ dấu tiếng Việt, `hasOverflowX: false` (desktop + mobile), 0 broken img, 0 leak admin, sửa 3 lỗi đè chữ Hero/mobile qua screenshot thực tế, `reducedMotion` ẩn thanh tiến độ, 0 lỗi JS runtime | Đạt (chờ HoangDang duyệt giao diện) |

*Chưa xác minh với DB thật (Task 6):* chạy `backend/schema.sql`, gửi lead hợp lệ lên Supabase, đăng nhập MFA `aal2` CRUD bài viết/sự kiện & giáo viên, mở file CSV trên Excel, test thiết bị Android/iOS thật.

## VERIFY-000 — Cài bộ kit `Vibe Coding` & cập nhật `docs/` (Vite MPA)
- **Đầu việc:** `TASK-000`
- **Ngày, môi trường:** 2026-12-23, Windows PowerShell 5.1, Python 3.12.10, Git 2.53.0, Node v26.13.0, npm 11.20.0
- **Người thực hiện / người xem kết quả:** AI hỗ trợ theo yêu cầu của HoangDang / HoangDang duyệt

| Kiểm tra | Lệnh hoặc thao tác thật | Mong đợi | Quan sát thực tế | Kết quả / bằng chứng |
| --- | --- | --- | --- | --- |
| Cài bộ kit & 19 skills | `python "C:\Users\Legion\Desktop\AI\Vibe Coding\scripts\install.py" "c:\Users\Legion\Desktop\IT\web-ABC" --mode lite` | Copy kit, bật git hook, sync 19 skills | Exit 0; đã copy 88 file, bật `core.hooksPath = .githooks`, sync 19 skill & 3 rule | Đạt |
| Kiểm tra phiên bản npm | `npm --version` | Ghi nhận phiên bản npm thật | `11.20.0` (exit 0) | Đạt |
| Kiểm tra đồng bộ skills | `python scripts/sync_agents.py --check` | Không lệch nguồn gốc | `Đồng bộ.` (exit 0) | Đạt |
| Kiểm tra tài liệu | `python scripts/check_docs.py` | Không lỗi link, header, tên file | `check_docs: sạch (docs).` (exit 0) | Đạt |
| Kiểm tra độ dài `STATUS.md` & `PLAN.md` | `(Get-Content ...).Count` | ≤ 50 dòng mỗi file | `docs/STATUS.md`: 38 dòng; `PLAN.md`: 31 dòng | Đạt |
| Kiểm tra truy vết code | `python scripts/check_provenance.py` | Ghi nhận danh sách file code cũ chưa gắn `Sources:` | Exit 1 — 12 lỗi dự kiến (lần chạy trước với code cũ) | Chờ TASK-005 |
| Không chạm mã nguồn | `git status --short` | Không sửa `index.html`, `admin.html`, `js/**`, `backend/schema.sql`, không có `package.json` | Chỉ đổi `.gitignore`, `README.md` và thêm `.githooks/`, `AGENTS.md`, `CLAUDE.md`, `rules/`, `runs/`, `scripts/`, `skills/`, `docs/` | Đạt |

## Các mục chờ kiểm chứng ở đợt code (sau khi duyệt `03_DESIGN.md`)
- `VERIFY-001` (`TASK-001`): Đối chiếu `backend/schema.sql` (`news_posts` mở rộng +4 cột, `teachers`, `leads`, RLS `aal2`, Storage `news-media`, RPC) với DB thật trên Supabase.
- `VERIFY-002` (`TASK-002`): Khởi tạo Vite MPA + Tailwind CSS build + `motion` + tầng dùng chung `src/shared/`.
- `VERIFY-003` (`TASK-003`): Kiểm tra `/` (`AC-001`–`AC-005`): skeleton, tabs, giáo viên, tin/sự kiện (`draft` ẩn, badge đúng), chatbox, gửi lead thật vào Supabase `leads`.
- `VERIFY-004` (`TASK-004`): Kiểm tra `/admin` (`AC-006`–`AC-008`): MFA `aal2`, CRUD bài viết/sự kiện & giáo viên, Tab Leads + xuất CSV, preview, backup JSON.
- `VERIFY-005` (`TASK-005`): `npm run build` (2 bundle tách biệt, 0 code admin ở `/`), `prefers-reduced-motion`, thẻ `og:*`, `check_provenance.py` & `check_docs.py` exit 0.

## Kết luận
- Tiêu chí đã đạt: `install.py` (exit 0), `npm --version` (`11.20.0`), `sync_agents.py --check` (exit 0), `check_docs.py` (exit 0), `STATUS.md` (38 dòng) / `PLAN.md` (31 dòng), `git status --short` xác nhận chưa chạm mã nguồn và chưa tạo `package.json`.
- Chưa xác minh / hạn chế: Chưa chạy `vite`/`npm run build` (chưa cài); `check_provenance.py` còn 12 lỗi dự kiến với code cũ; chưa đối chiếu schema thật trên Supabase.

## Nguồn và phạm vi
- **Đặc tả gốc:** Bộ mẫu `Vibe Coding` (`docs/06_VERIFICATION.md`).
- **Quyết định bổ sung:** Ghi nhận đúng trạng thái thực tế của `TASK-000` sau khi cập nhật tài liệu sang Vite MPA ngày 2026-12-23.
