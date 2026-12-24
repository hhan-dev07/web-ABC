# Công cụ và môi trường

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Công cụ và môi trường (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-24T21:33+07:00 |
| Updated by | HoangDang |
| Phạm vi | Công cụ kiểm tra thực tế trên máy Windows phát triển và lệnh chạy chuẩn (kèm lệnh Vite dự kiến sau `TASK-002`) |

*Không ghi API key, mật khẩu hoặc token bí mật vào tài liệu.*

## Môi trường đã kiểm tra (2026-12-23)
| Công cụ | Phiên bản thực tế | Ghi chú |
| --- | --- | --- |
| OS / Shell | Windows — PowerShell 5.1 | Không dùng `&&`/`||` trong PS 5.1; dùng `;` và kiểm `$LASTEXITCODE` |
| Python | `Python 3.12.10` | Chạy scripts bộ `Vibe Coding` và HTTP server xem bản cũ |
| Git | `git version 2.53.0.windows.2` | Hook đã bật: `core.hooksPath = .githooks` |
| Node.js | `v26.13.0` | Sẵn sàng cho Vite MPA & Tailwind CSS build |
| npm | `11.20.0` | Đã kiểm tra qua `npm --version` |

## Công cụ dự án dùng
| Nhu cầu | Công cụ | Khi dùng | Cách kiểm tra |
| --- | --- | --- | --- |
| Hosting tĩnh (0đ) | **Cloudflare Pages** *(khuyến nghị)* hoặc GitHub Pages / Vercel | Triển khai `dist/` sau khi build Vite MPA | Kiểm tra URL `/` và `/admin` thực tế |
| Bundler & Build (từ `TASK-002`) | **Vite** (MPA: `index.html` + `admin.html`) | Dev server & build 2 bundle tách biệt | `npm run build` *(chưa cài)* |
| CSS Build (từ `TASK-002`) | **Tailwind CSS** (thay Play CDN) | Compile CSS tĩnh gọn nhẹ | Kiểm tra file CSS trong `dist/assets/` *(chưa cài)* |
| UI Animation (từ `TASK-002`) | **`motion`** (vanilla JS ~4 KB) | Hero stagger, scroll-reveal, tab/modal transitions | Kiểm tra trên trình duyệt + `prefers-reduced-motion` *(chưa cài)* |
| Backend / Auth / Storage | Supabase (`@supabase/supabase-js@2`) | `news_posts`, `teachers`, `leads`, MFA `aal2`, Storage `news-media` | Kiểm tra trên Supabase Dashboard |
| Video Hosting | Cloudinary (unsigned upload preset, cần khóa restriction) | Upload & phát video tin tức ≤100 MB | Progress bar & playback |
| Webhook phụ (tùy chọn/legacy) | Google Apps Script | Không còn là luồng lưu lead chính sau `TASK-003` | — |
| Kiểm tra tài liệu & skills | `scripts/check_docs.py`, `scripts/sync_agents.py` | Trước khi chốt tài liệu / commit | Exit code `0` |
| Kiểm tra truy vết code | `scripts/check_provenance.py` | Khi triển khai hoặc sửa code | Exit code `0` (sau `TASK-005`) |

## Lệnh thật (đã cài & xác minh)
| Mục đích | Lệnh | Thư mục chạy | Điều kiện / Kết quả |
| --- | --- | --- | --- |
| Cài dependencies | `npm install` | Gốc repo `web-ABC/` | `vite`, `tailwindcss`, `@tailwindcss/vite`, `motion`, `@supabase/supabase-js` |
| Chạy dev server local | `npm run dev` | Gốc repo `web-ABC/` | Mở `http://localhost:3001/` và `http://localhost:3001/admin.html` |
| Build production (2 bundle) | `npm run build` | Gốc repo `web-ABC/` | Exit 0 (`1.08s`); xuất `dist/` (bỏ `*.zip`) |
| Xem thử bản production | `npm run preview` | Gốc repo `web-ABC/` | Mặc định cổng `3001` (lần kiểm chứng trước trên cổng `4173`) |
| Chạy unit tests | `npm test` | Gốc repo `web-ABC/` | `node --test tests/*.test.js` (`32/32 PASS`) |
| Kiểm tra chuẩn tài liệu | `python scripts/check_docs.py` | Gốc repo `web-ABC/` | Python 3.12+ |
| Kiểm tra đồng bộ skills | `python scripts/sync_agents.py --check` | Gốc repo `web-ABC/` | Sau mỗi lần sửa `skills/`, `AGENTS.md`, `rules/` |
| Đồng bộ lại skills | `python scripts/sync_agents.py` | Gốc repo `web-ABC/` | Sinh `.agents/` và `.claude/skills/` |
| Kiểm tra truy vết nguồn gốc code | `python scripts/check_provenance.py` | Gốc repo `web-ABC/` | `PASS — 0 lỗi, 0 cảnh báo` |

## Biến môi trường dự kiến (`.env` local / Cloudflare Pages — chỉ chứa key công khai)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_CLOUDINARY_CLOUD_NAME`
- `VITE_CLOUDINARY_UPLOAD_PRESET`
- *(Không bao giờ đưa `service_role` key hay mật khẩu tài khoản vào biến `VITE_*` hoặc repo Git.)*

## Nguồn và phạm vi
- **Bằng chứng thực tế:** Chạy `python --version`, `git --version`, `node --version`, `npm --version` ngày 2026-12-23.
- **Đặc tả gốc:** Bộ script `Vibe Coding` (`scripts/check_docs.py`, `scripts/check_provenance.py`, `scripts/sync_agents.py`) và quyết định Vite MPA ngày 2026-12-23.
