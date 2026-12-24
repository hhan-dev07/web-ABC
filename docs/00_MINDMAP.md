# Sơ đồ quy trình

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Sơ đồ quy trình (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:00+07:00 |
| Updated by | HoangDang |
| Phạm vi | Điều hướng bộ tài liệu `docs/` cho dự án `web-ABC` (Chế độ Lite) |

```mermaid
flowchart TD
    A["01_DEFINE & 02_REQUIREMENTS"] --> B["03_DESIGN & 05_TOOLS"]
    B --> C["04_BREAKDOWN & PLAN.md"]
    C --> D["Triển khai từng đầu việc"]
    D --> E["06_VERIFICATION & check_provenance.py"]
    E --> F{"Đạt tiêu chí?"}
    F -->|Chưa| D
    F -->|Đạt| G{"Còn đầu việc?"}
    G -->|Có| D
    G -->|Hết| H["08_RELEASE & GitHub Pages"]
```

## Dùng file nào ở thời điểm nào?
| Thời điểm | File cần dùng |
| --- | --- |
| Mở đầu phiên làm việc | `AGENTS.md`; `docs/STATUS.md` |
| Xác định bài toán & phạm vi | `README.md`; `docs/01_DEFINE.md`; `02_REQUIREMENTS.md` |
| Thiết kế kiến trúc & thư mục | `docs/03_DESIGN.md`; `05_TOOLS.md` |
| Chia việc & triển khai | `docs/04_BREAKDOWN.md`; `runs/YYYY-MM-DD/nn_task/PLAN.md` |
| Kiểm tra code & bằng chứng | `docs/06_VERIFICATION.md`; `runs/.../EXEC.md` |
| Kết thúc buổi làm | `docs/07_WORK_LOG.md`; cập nhật `STATUS.md` |
| Phát hành & theo dõi | `docs/08_RELEASE.md` |
| Tài liệu chuyên sâu | `docs/architecture/`, `docs/database/`, `docs/operations/` |
| 14 bước tham chiếu | `docs/guides/` (`01-define/` … `14-definition-of-done/`, `references/`) |
| Khai báo AI & truy vết file | `docs/09_AI_USAGE.md`; `docs/provenance.json` |

## Nguồn và phạm vi
- **Đặc tả gốc:** Bộ mẫu `Vibe Coding` (`docs/00_MINDMAP.md`).
- **Quyết định bổ sung:** Rút gọn bảng điều hướng theo chế độ **Lite** của `web-ABC`.
