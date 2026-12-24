# Triển khai & Bảo mật

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Triển khai Vite MPA & checklist bảo mật (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:20+07:00 |
| Updated by | HoangDang |
| Phạm vi | Quy trình build/deploy **Cloudflare Pages** (hoặc GitHub Pages / Vercel) và checklist bảo mật (`DRAFT`) |

## 1. Danh mục rủi ro bảo mật cần đóng trước khi chạy thật
| Mức | Vấn đề đã phát hiện | Hành động khắc phục | Trạng thái |
| --- | --- | --- | --- |
| **Cao** | `README.md` cũ từng ghi mật khẩu Gmail plaintext | Đã gỡ khỏi `README.md`; **HoangDang cần đổi mật khẩu ngay** và rà lịch sử Git nếu repo từng public | Chưa xong (`TASK-006`) |
| **Cao** | Chưa có `backend/schema.sql` để kiểm chứng RLS `aal2` | Viết `backend/schema.sql`: khóa `news_posts` (`anon` chỉ đọc `published`/`ended`), `teachers`, **`leads` (`anon` chỉ `INSERT`, cấm `SELECT`)**, Storage `news-media` chỉ `aal2` ghi/xóa | Chưa xong (`TASK-001`) |
| **Trung bình** | Chưa thoát HTML (`escapeHtml`) & còn inline `onclick` nối chuỗi | Dùng `escapeHtml()` trong `src/shared/utils/dom.js` và chuyển toàn bộ sang `addEventListener` / `data-*` | Chưa bắt đầu (`TASK-002`–`004`) |
| **Trung bình** | Cloudinary dùng unsigned upload preset | Khóa restriction (định dạng video, max size, folder, allowed origins) trên Cloudinary Dashboard | Chưa xác minh (`TASK-006`) |
| **Trung bình** | Google Apps Script `mode: 'no-cors'` gây rơi lead âm thầm | **Đã chốt thay bằng Supabase `leads`** (`LeadsAPI.submit()` nhận kết quả thật) | Chưa triển khai (`TASK-003`) |
| **Thấp** | `video/videotestapp.zip` (~81 MB) nằm trong repo | Xác nhận có cần giữ không; nếu không nên gỡ khỏi Git để nhẹ clone/deploy | Chờ HoangDang chốt (`TASK-006`) |

## 2. Quy trình build & triển khai (từ sau `TASK-005`)
1. Chạy đủ kiểm tra trước khi phát hành:
   - `python scripts/sync_agents.py --check`
   - `python scripts/check_docs.py`
   - `python scripts/check_provenance.py`
   - `npm run build` *(kiểm tra `dist/` có 2 entry tách biệt: `index.html` và `admin.html`, bundle `/` không chứa code `/admin`)*
2. Chạy `npm run preview` và kiểm thử tay các luồng `AC-001`–`AC-009` (gồm gửi 1 lead thử và kiểm tra trong `/admin`).
3. **Triển khai Cloudflare Pages (khuyến nghị, 0đ, nhanh tại VN):**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Biến môi trường: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`.
   - *(Phương án thay thế: GitHub Pages hoặc Vercel với cùng lệnh build & output `dist/`.)*
4. Chỉ commit & push / deploy khi HoangDang xác nhận phạm vi phát hành.
5. **Rollback:** Revert commit trên nhánh triển khai (hoặc chọn deployment trước trên Cloudflare Pages); dữ liệu Supabase khôi phục từ bản backup JSON gần nhất nếu cần.

## 3. Lưu ý an toàn về biến `VITE_*`
- Mọi biến có tiền tố `VITE_` đều được đóng gói công khai vào JS phía trình duyệt. **Tuyệt đối không** đặt `service_role` key, mật khẩu SMTP/Gmail hay API secret vào `VITE_*`.

## Nguồn và phạm vi
- **Đặc tả gốc:** [../08_RELEASE.md](../08_RELEASE.md), [../03_DESIGN.md](../03_DESIGN.md).
- **Quyết định bổ sung (2026-12-23):** Bổ sung quy trình build Vite MPA, Cloudflare Pages và giải pháp Supabase `leads` thay `no-cors`.
- **Trạng thái:** `DRAFT`.
