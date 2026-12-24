# Khai báo sử dụng AI

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Khai báo sử dụng AI |
| Created date | 2026-12-24 |
| Created by | hhan-dev07 |
| Last updated | 2026-12-24T12:15+07:00 |
| Updated by | Antigravity |
| Phạm vi | Nhật ký hỗ trợ của AI trong dự án `web_trungtamABC` |

## Tóm tắt chung
- **Công cụ AI đã dùng:** Antigravity
- **Mục đích chính:** Khảo sát kiến trúc mã nguồn, lập bộ tài liệu chuẩn, dọn bảo mật, sửa lỗi lặp hàm, chuẩn hóa tầng API và bổ sung SEO/OpenGraph.
- **Đóng góp chính của người phụ trách (`hhan-dev07`):** Xác định bài toán, duyệt tài liệu thiết kế, chọn phạm vi triển khai và kiểm chứng kết quả thực tế.

## Bảng chi tiết theo lần thay đổi
| Ngày | Hạng mục | Người phụ trách | Thành phần AI hỗ trợ | Mục đích | Kiểm tra đã chạy |
| --- | --- | --- | --- | --- | --- |
| 2026-12-24 | GĐ 0 + GĐ 1 + Mobile Fix + GĐ 3 (`TASK-013`) | `hhan-dev07` | `docs/`, `.gitignore`, `README.md`, `backend/schema.sql`, `js/utils/`, `js/data/`, `js/modules/`, `js/api/media.api.js`, `js/pages/`, `index.html`, `admin.html` | Chuẩn hóa docs, sửa bug/XSS/mobile layout, đồng bộ schema SQL, tách module `home.page.js` | `node --check` 13/13 PASS; load-order smoke PASS; HTTP 200 PASS (`VERIFY-001..005`) |

## Nguồn và phạm vi
- **Nguồn gốc:** Mẫu `Vibe Coding/workflow/docs/09_AI_USAGE.md`.
- **Phạm vi:** Khai báo minh bạch phần hỗ trợ của AI trong dự án.
