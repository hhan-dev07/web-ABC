# Kiến trúc chi tiết (`docs/architecture/`)

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Mục lục kiến trúc chi tiết (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Đặc tả tách module **Vite MPA** (`src/shared/`, `src/public/`, `src/admin/`) + Tailwind CSS build + `motion` (`DRAFT`) |

## Danh sách tài liệu
| File | Nội dung |
| --- | --- |
| [shared-core.md](shared-core.md) | Tầng lõi dùng chung `src/shared/`: `config/`, `api/`, `data/`, `utils/`, `styles/` |
| [home-modules.md](home-modules.md) | Đặc tả 9 module trang chủ `src/public/` (kèm `animations.js`, skeleton, SEO/OG) & chuyển inline handler ở `index.html` |
| [admin-modules.md](admin-modules.md) | Đặc tả 8 module quản trị `src/admin/` (kèm `news-events-manager.js`, `leads-manager.js`, MFA `aal2`) |

## Nguyên tắc phụ thuộc (Dependency Rules)
```text
index.html (/)    ──► src/public/* ──┐
                                     ├──► src/shared/api/* ──► src/shared/config/env.js ──► Supabase | Cloudinary
admin.html (/admin) ─► src/admin/*  ─┼──► src/shared/data/*
                                     ├──► src/shared/utils/*
                                     └──► src/shared/styles/main.css (Tailwind build)
```
- **Cô lập 2 bundle:** `src/public/` **không được import** bất cứ gì từ `src/admin/` (và ngược lại) để bundle `/` luôn nhẹ và không lộ code quản trị.
- Không module nào trong `src/public/` hoặc `src/admin/` được gọi trực tiếp `supabaseClient` hoặc `fetch` tới dịch vụ ngoài (bắt buộc đi qua `src/shared/api/`).
- `src/shared/utils/` và `src/shared/data/` giữ thuần (không import `api/` hay page modules).
- Không gắn handler lên `window.*`; dùng `addEventListener` / `data-*` và thoát ký tự bằng `escapeHtml()`.

## Nguồn và phạm vi
- **Đặc tả gốc:** [../03_DESIGN.md](../03_DESIGN.md).
- **Trạng thái:** `DRAFT` — chưa chỉnh code.
