# web-ABC — Website & CMS Trung Tâm ABC

Website giới thiệu tuyển sinh công khai (`/` — `index.html`) và hệ thống quản trị nội dung CMS (`/admin` — `admin.html`) cho **Trung Tâm ABC** (*Dạy Thành Tâm - Học Thành Tài*).

> Dự án áp dụng bộ quy trình và kiểm soát **Vibe Coding** (Chế độ **Lite**). Xem hiện trạng ngắn gọn tại [docs/STATUS.md](docs/STATUS.md) và quy tắc làm việc cho AI tại [AGENTS.md](AGENTS.md).

## Thông tin dự án
- **Mục tiêu:** Cổng thông tin khóa học, đội ngũ giáo viên, tin tức/sự kiện, tư vấn tự động & thu lead đáng tin cậy; CMS tự quản lý bài viết/sự kiện, giáo viên, leads và sao lưu dữ liệu.
- **Người sử dụng:** Phụ huynh/học sinh (`/` — bundle không chứa code admin) và Quản trị viên trung tâm (`/admin` — MFA/TOTP 2 lớp `aal2`).
- **Kiến trúc:** **Vite MPA** (2 entry tĩnh tách biệt) + **Tailwind CSS v4** (build tĩnh, bỏ Play CDN) + **`motion` v12** (scroll progress, parallax badge, counter `10.000+`, bento reveal, spring hover/press, tôn trọng `prefers-reduced-motion`) + **Supabase** (`news_posts` mở rộng, `teachers`, bảng mới **`leads`**, Storage `news-media`) + **Cloudinary** (video). **Không dùng Rust backend.**
- **Deploy dự kiến:** **Cloudflare Pages** *(khuyến nghị)* hoặc GitHub Pages / Vercel (0đ hosting).
- **Người chịu trách nhiệm:** `HoangDang`.
- **Trạng thái hiện tại:** `Đã triển khai, chưa xác minh` — đã hoàn thành **Tasks 1–5 chạy local** (gồm QA, Review độc lập, sửa P1/P2 & nâng cấp Motion UI), chờ `HoangDang` nghiệm thu và thực hiện **Task 6** (migrate Supabase thật, bảo mật & deploy).

## Chạy local và kiểm tra
- **Môi trường đã kiểm tra:** Python `3.12.10`, Git `2.53.0`, Node.js `v26.13.0`, npm `11.20.0` (Windows PowerShell 5.1).
- **Cài đặt & chạy local:**
  ```powershell
  npm install
  npm run dev
  ```
  Truy cập `http://localhost:3001/` (trang chủ) hoặc `http://localhost:3001/admin.html` (quản trị).
- **Build, xem thử & kiểm thử:**
  ```powershell
  npm test         # node --test tests/*.test.js (32/32 PASS)
  npm run build    # xuất dist/ gồm 2 bundle tách biệt
  npm run preview  # xem thử bản production local
  ```
- **Biến môi trường:** Sao chép [.env.example](.env.example) thành `.env` và điền các khóa công khai `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`. **Không lưu mật khẩu, `service_role` key hay bí mật khác trong repo.**
- **Kiểm tra tài liệu, truy vết code & đồng bộ skills:**
  ```powershell
  python scripts/check_docs.py
  python scripts/check_provenance.py
  python scripts/sync_agents.py --check
  ```
- Chi tiết: xem [docs/05_TOOLS.md](docs/05_TOOLS.md).

## Cấu trúc dự án
```text
web-ABC/
├── index.html                  # Entry 1 (/): Trang chủ công khai (0 code admin)
├── admin.html                  # Entry 2 (/admin): Trang quản trị CMS (MFA aal2)
├── vite.config.js              # Cấu hình Vite MPA + copy media tĩnh (bỏ *.zip)
├── package.json                # Scripts & dependencies (vite, tailwind v4, motion, supabase)
├── .env.example                # Mẫu biến môi trường công khai (không commit .env)
├── src/
│   ├── shared/                 # Tầng lõi dùng chung: config/, api/, data/, utils/, styles/
│   ├── public/                 # 9 module trang chủ (tabs, giáo viên, tin/sự kiện, chatbox, leads, animations)
│   └── admin/                  # 8 module quản trị (MFA aal2, stats, sự kiện, giáo viên, Leads CRM, backup)
├── tests/                      # 4 file unit test (node --test: 32 tests)
├── backend/schema.sql          # SQL schema tham chiếu (news_posts +4 cột, leads, RLS aal2, RPC) — chờ apply thật
├── images/ & video/            # Tài nguyên media tĩnh
├── docs/                       # Toàn bộ tài liệu dự án (STATUS, 00..09, architecture, database, operations, guides, templates)
├── runs/                       # Cặp PLAN.md / EXEC.md cho từng đầu việc
├── rules/, skills/, scripts/   # Bộ chuẩn Vibe Coding (19 skills synced sang .agents/ & .claude/skills/)
└── AGENTS.md, CLAUDE.md        # Quy tắc làm việc cho AI
```

## Bản đồ tài liệu
Xem mục lục đầy đủ tại [docs/README.md](docs/README.md).

| Khu vực | Đường dẫn | Mục đích |
| --- | --- | --- |
| Quy tắc AI | [AGENTS.md](AGENTS.md) | Quy tắc làm việc cho AI & ánh xạ ý định tiếng Việt sang skills |
| Đầu phiên | [docs/STATUS.md](docs/STATUS.md) | Hiện trạng ngắn gọn (≤50 dòng), cửa vào đầu phiên |
| Tổng quan & Yêu cầu | [docs/01_DEFINE.md](docs/01_DEFINE.md), [docs/02_REQUIREMENTS.md](docs/02_REQUIREMENTS.md) | Bài toán, `FR-001`–`FR-013`, `AC-001`–`AC-009`, bảng truy vết |
| Thiết kế & Tiến độ | [docs/03_DESIGN.md](docs/03_DESIGN.md), [docs/04_BREAKDOWN.md](docs/04_BREAKDOWN.md) | Kiến trúc Vite MPA, cây thư mục & `TASK-000`–`TASK-006` |
| Kiến trúc chi tiết | [docs/architecture/README.md](docs/architecture/README.md) | `shared-core.md`, `home-modules.md`, `admin-modules.md` |
| CSDL & Tích hợp | [docs/database/README.md](docs/database/README.md) | `schema.md` (`news_posts` mở rộng, `teachers`, `leads`), `integrations.md` |
| Vận hành & Bảo mật | [docs/operations/README.md](docs/operations/README.md) | `admin-guide.md`, `deployment-and-security.md` |
| Công cụ & Kiểm chứng | [docs/05_TOOLS.md](docs/05_TOOLS.md), [docs/06_VERIFICATION.md](docs/06_VERIFICATION.md) | Môi trường, lệnh thật & bằng chứng kiểm tra |
| Nhật ký & AI | [docs/07_WORK_LOG.md](docs/07_WORK_LOG.md), [docs/09_AI_USAGE.md](docs/09_AI_USAGE.md) | Nhật ký buổi làm & khai báo sử dụng AI |
| Hướng dẫn bước | `docs/guides/` | 14 hướng dẫn bước Vibe Coding & `PROMPT_TEMPLATES.md` |
| Báo cáo thực thi mới nhất | [runs/2026-12-23/02_vite_mpa_build/EXEC.md](runs/2026-12-23/02_vite_mpa_build/EXEC.md) | Bằng chứng triển khai Tasks 1–5, QA, Review độc lập & Motion UI |

## Lưu ý bảo mật
- Phiên bản `README.md` cũ từng chứa ghi chú thông tin đăng nhập Gmail dạng plaintext; dòng này đã được gỡ bỏ khi viết lại tài liệu. Nếu repo từng được đẩy công khai, vui lòng **đổi mật khẩu ngay** và rà lại lịch sử Git.
- Tài liệu cũ `HUONG-DAN-ADMIN.md` hiện được giữ nguyên để đối chiếu cho tới khi chủ dự án quyết định gộp/xóa.
