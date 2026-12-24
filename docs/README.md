# Tài liệu dự án `web-ABC`

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Mục lục tổng hợp tài liệu (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:05+07:00 |
| Updated by | HoangDang |
| Phạm vi | Cổng điều hướng duy nhất tới toàn bộ tài liệu dưới `docs/` (Chế độ **Lite**) |

## 1. Tài liệu cốt lõi (Vibe Coding — Lite Mode)
| File | Mục đích |
| --- | --- |
| [STATUS.md](STATUS.md) | Hiện trạng ngắn gọn (≤50 dòng), cửa vào đầu phiên cho AI |
| [00_MINDMAP.md](00_MINDMAP.md) | Sơ đồ quy trình làm việc |
| [01_DEFINE.md](01_DEFINE.md) | Bài toán, What/Why/When/Where/Which/How, câu hỏi mở |
| [02_REQUIREMENTS.md](02_REQUIREMENTS.md) | Yêu cầu `FR-001`–`FR-011`, `AC-001`–`AC-008`, bảng truy vết |
| [03_DESIGN.md](03_DESIGN.md) | Kiến trúc tổng thể, *Cây thư mục và ranh giới*, `DEC-001`–`DEC-004` |
| [04_BREAKDOWN.md](04_BREAKDOWN.md) | Danh sách đầu việc `TASK-000`–`TASK-006` và tiến độ |
| [05_TOOLS.md](05_TOOLS.md) | Môi trường, công cụ và lệnh chạy thật |
| [06_VERIFICATION.md](06_VERIFICATION.md) | Bằng chứng kiểm chứng & debug |
| [07_WORK_LOG.md](07_WORK_LOG.md) | Nhật ký buổi làm & bàn giao ngữ cảnh |
| [08_RELEASE.md](08_RELEASE.md) | Checklist phát hành GitHub Pages & rollback |
| [09_AI_USAGE.md](09_AI_USAGE.md) | Khai báo sử dụng AI |

## 2. Tài liệu chuyên sâu (chia chi tiết)
- **Kiến trúc từng tầng:** [architecture/README.md](architecture/README.md) — [shared-core.md](architecture/shared-core.md), [home-modules.md](architecture/home-modules.md), [admin-modules.md](architecture/admin-modules.md).
- **Cơ sở dữ liệu & tích hợp:** [database/README.md](database/README.md) — [schema.md](database/schema.md), [integrations.md](database/integrations.md).
- **Vận hành & bảo mật:** [operations/README.md](operations/README.md) — [admin-guide.md](operations/admin-guide.md), [deployment-and-security.md](operations/deployment-and-security.md).

## 3. Thư mục tham chiếu của bộ kit
- `templates/` — Mẫu hồ sơ thay đổi, tiếp nhận lỗi, quyết định theo `rules/DOCS.md`.
- `guides/` — 14 hướng dẫn bước quy trình Vibe Coding (`01-define/` … `14-definition-of-done/`) và `references/PROMPT_TEMPLATES.md`.

## Nguồn và phạm vi
- **Nguồn gốc:** Tổ chức lại từ `workflow/docs/` theo yêu cầu dùng trực tiếp `docs/` và chia nhỏ chi tiết của HoangDang ngày 2026-12-23.
- **Trạng thái:** `DRAFT`.
