# Khai báo sử dụng AI

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Khai báo sử dụng AI (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-24T14:05+07:00 |
| Updated by | HoangDang |
| Phạm vi | Nơi duy nhất ghi nhận việc sử dụng AI trong dự án `web-ABC` |

*Người phụ trách (`HoangDang`) chịu trách nhiệm rà soát, kiểm chứng và giải thích được phần mình duyệt. Không dùng AI để nộp toàn bộ sản phẩm mà không kiểm chứng.*

## Tóm tắt chung
- Công cụ AI đã dùng (Tools used): Antigravity (Gemini)
- Mục đích chính (Main purpose): Khảo sát kiến trúc hiện có, cài bộ `Vibe Coding`, soạn khung tài liệu `docs/`, cập nhật theo kiến trúc Vite MPA + `news_posts` mở rộng + `leads`, kế hoạch `PLAN.md` và cập nhật `README.md`.
- Đóng góp chính của người phụ trách: Chốt chuẩn `Vibe Coding` (Lite Mode), bỏ `workflow/` chuyển sang `docs/` chi tiết, chốt kiến trúc **Vite MPA + Tailwind CSS build + `motion` + Supabase** (không dùng Rust), chốt mở rộng `news_posts` & thêm bảng `leads`, giới hạn đợt này chỉ sửa tài liệu.

## Bảng chi tiết theo lần sửa
| Ngày | Mã lần sửa | Người | Module / thành phần AI hỗ trợ | Công cụ AI | Mục đích prompt chính | Đã review / chỉnh sửa gì | Kiểm tra đã chạy |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-23 | Lite (`TASK-000`) | HoangDang | Cài kit `Vibe Coding`, 19 skills, `docs/STATUS.md` & `00`–`09`, `docs/architecture/`, `docs/database/`, `docs/operations/`, `PLAN.md`, `README.md` | Antigravity (Gemini) | Khảo sát `web-ABC`, cài chuẩn `Vibe Coding`, tổ chức `docs/` chi tiết (chưa sửa code) | Chờ HoangDang rà soát & duyệt | `install.py` exit 0; `check_docs.py` & `sync_agents.py --check` xem `06_VERIFICATION.md` |
| 2026-12-23 | Lite (`TASK-000` cập nhật) | HoangDang | Cập nhật toàn bộ `docs/`, `README.md`, `PLAN.md` sang **Vite MPA + Tailwind build + `motion` + Supabase** (`news_posts` +4 cột, bảng `leads`) | Antigravity (Gemini) | Phân tích lỗ hổng, tư vấn kiến trúc (không dùng Rust), cập nhật tài liệu trước khi code | HoangDang đã chốt 2 quyết định kiến trúc & DB; chờ duyệt tài liệu | `npm --version` (`11.20.0`); kết quả kiểm tra mới nhất xem `06_VERIFICATION.md` |
| 2026-12-23 | Lite (`TASK-001`–`TASK-005`) | HoangDang | Triển khai Vite MPA, `src/shared/`, `src/public/`, `src/admin/`, `backend/schema.sql`, `tests/*.test.js`, sửa 3 P1 + P2 sau review, `EXEC.md` | Antigravity (5 subagent: `builder-shared`, `builder-public`, `builder-admin`, `qa-tester`, `independent-reviewer`) | Triển khai local theo từng task với test & review độc lập | Đã sửa toàn bộ P1 + P2; chờ HoangDang review & chạy Task 6 | `npm test` (32/32), `npm run build` (1.08s), Playwright PASS, `check_provenance.py` (`PASS — 0 lỗi`) |
| 2026-12-23 | Lite (Motion UI) | HoangDang | Nâng cấp `src/public/animations.js`, `src/shared/styles/main.css`, hooks trong `index.html` và `programs.js`/`teachers.js`/`news-events.js`/`chatbox.js` | Antigravity (Gemini) | Thêm bộ animation cảm hứng từ `motion.dev/ui` bằng gói `motion` v12 vanilla JS | Giữ 0 dependency mới, tôn trọng `prefers-reduced-motion` | `npm test` (32/32), `npm run build` (`972ms`), Playwright scroll/counter/reducedMotion PASS |
| 2026-12-24 | Lite (Docs sync & commits) | HoangDang | Đồng bộ `README.md`, `docs/02_REQUIREMENTS.md`, `docs/architecture/home-modules.md`, `docs/database/README.md`, `docs/STATUS.md`, `docs/09_AI_USAGE.md`; tạo 7 atomic git commits | Antigravity (Gemini) | Đồng bộ tài liệu cho khớp code hiện tại và commit tách theo từng mảng | Chờ HoangDang kiểm tra commit & thực hiện Task 6 | `check_docs.py` (0), `check_provenance.py` (0), `sync_agents.py --check` (0) |

## Nguồn và phạm vi
- **Đặc tả gốc:** Bộ mẫu `Vibe Coding` (`docs/09_AI_USAGE.md`).
- **Quyết định bổ sung:** Ghi nhận đúng phiên làm việc ngày 2026-12-23.
