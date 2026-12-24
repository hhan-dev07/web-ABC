# Công cụ và môi trường

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Công cụ và môi trường |
| Created date | 2026-12-24 |
| Created by | hhan-dev07 |
| Last updated | 2026-12-24T12:10+07:00 |
| Updated by | Antigravity |
| Phạm vi | Môi trường phát triển, thư viện CDN và lệnh kiểm tra |

Không ghi API key, mật khẩu hoặc token vào tài liệu.

## Công cụ & thư viện
| Nhu cầu | Công cụ / Thư viện | Ghi chú |
| --- | --- | --- |
| Giao diện | HTML5 + Tailwind CSS CDN + Font Awesome 6.5.1 | Không có bước build (`package.json` không sử dụng) |
| Backend & Auth | `@supabase/supabase-js@2` (CDN) | Auth MFA (AAL2), PostgreSQL, Storage `news-media` |
| Video Hosting | Cloudinary Unsigned Upload | Preset cấu hình trong `js/config/env.js` |
| Form Lead | Google Apps Script Web App | Nhận POST JSON (chế độ `no-cors`) |
| Kiểm tra cú pháp JS | `node --check <file>` (Node v24.14.0) | Kiểm tra lỗi syntax nhanh cho mọi file trong `js/` |
| Chạy preview cục bộ | `python -m http.server 5500` (Python 3.13.2) hoặc VS Code Live Server | Tránh mở trực tiếp `file://` khi test |
| Quản lý phiên bản | Git (`git status`, `git diff`) | Nhánh `main` |

## Lệnh thật
| Mục đích | Lệnh | Thư mục chạy | Điều kiện |
| --- | --- | --- | --- |
| Kiểm tra cú pháp 1 file JS | `node --check js/pages/admin.page.js` | Gốc dự án | Đã cài Node.js |
| Kiểm tra cú pháp toàn bộ JS | `Get-ChildItem -Recurse js -Filter *.js \| ForEach-Object { node --check $_.FullName }` | Gốc dự án (PowerShell) | Đã cài Node.js |
| Chạy web local để kiểm tra | `python -m http.server 5500` | Gốc dự án | Đã cài Python 3 |

## Nguồn và phạm vi
- **Nguồn gốc:** Khảo sát môi trường thực tế (`node -v`, `python --version`) và mã nguồn `index.html`, `admin.html`, `js/`.
- **Phạm vi:** Các lệnh đã kiểm chứng có sẵn trên máy phát triển.
