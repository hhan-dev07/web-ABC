# Sơ đồ quy trình tài liệu

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Sơ đồ quy trình tài liệu |
| Created date | 2026-12-24 |
| Created by | hhan-dev07 |
| Last updated | 2026-12-24T12:10+07:00 |
| Updated by | Antigravity |
| Phạm vi | Bộ tài liệu `docs/` theo chuẩn Lite Mode |

```mermaid
flowchart TD
    A["01_DEFINE & 02_REQUIREMENTS"] --> B["03_DESIGN & 05_TOOLS"]
    B --> C["04_BREAKDOWN"]
    C --> D["Triển khai theo từng TASK"]
    D --> E["06_VERIFICATION (Kiểm chứng)"]
    E --> F{"Đạt AC?"}
    F -->|Chưa| D
    F -->|Đạt| G["07_WORK_LOG & STATUS"]
    G --> H["08_RELEASE (Phát hành)"]
```

## Bản đồ file trong `docs/`
| File | Mục đích |
| --- | --- |
| `STATUS.md` | Ảnh chụp hiện trạng ≤50 dòng đọc đầu phiên |
| `01_DEFINE.md` | Bài toán 5W1H và phạm vi |
| `02_REQUIREMENTS.md` | Yêu cầu chức năng (FR), nghiệm thu (AC), liên kết |
| `03_DESIGN.md` | Khảo sát, kiến trúc, ranh giới thư mục, quyết định & rủi ro |
| `04_BREAKDOWN.md` | Danh sách đầu việc (`TASK-xxx`) và tiến độ |
| `05_TOOLS.md` | Công cụ, SDK, lệnh kiểm tra thực tế |
| `06_VERIFICATION.md` | Bằng chứng kiểm tra và sửa lỗi |
| `07_WORK_LOG.md` | Nhật ký từng buổi làm việc |
| `08_RELEASE.md` | Checklist phát hành lên GitHub Pages |
| `09_AI_USAGE.md` | Khai báo sử dụng AI |

## Nguồn và phạm vi
- **Nguồn gốc:** Chuyển thể từ mẫu `Vibe Coding/workflow/docs/00_MINDMAP.md`.
- **Phạm vi:** Hướng dẫn tra cứu bộ tài liệu trong thư mục `docs/` của dự án `web_trungtamABC`.
