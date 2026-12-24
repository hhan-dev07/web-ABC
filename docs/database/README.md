# Cơ sở dữ liệu & Tích hợp (`docs/database/`)

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Mục lục cơ sở dữ liệu & tích hợp |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-24T14:05+07:00 |
| Updated by | HoangDang |
| Phạm vi | Hợp đồng bảng dữ liệu Supabase và tích hợp dịch vụ ngoài của `web-ABC` (`DRAFT`) |

## Danh sách tài liệu
| File | Nội dung |
| --- | --- |
| [schema.md](schema.md) | Chi tiết `news_posts`, `teachers`, Storage `news-media`, RPC `get_system_stats()`, khuyến nghị RLS |
| [integrations.md](integrations.md) | Supabase (gồm `leads` chính), Cloudinary (video), Google Apps Script (legacy/tùy chọn) & liên kết App Store |

## Lưu ý
- File [../../backend/schema.sql](../../backend/schema.sql) đã hoàn thiện SQL tham chiếu (mở rộng `news_posts` thêm 4 cột, bảng mới `leads`, RLS `aal2`, pre-flight `pg_policies`, Storage `news-media`, RPC `get_system_stats()` khóa `aal2`) — **chưa chạy lên Supabase thật**, chờ HoangDang xác nhận kiểu `id` (`uuid` vs `bigint`) và rà policy cũ trước khi apply.

## Nguồn và phạm vi
- **Đặc tả gốc:** [../03_DESIGN.md](../03_DESIGN.md).
- **Trạng thái:** `DRAFT`.
