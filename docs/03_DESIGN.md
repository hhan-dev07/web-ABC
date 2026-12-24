# Khảo sát và thiết kế

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Khảo sát và thiết kế |
| Created date | 2026-12-24 |
| Created by | hhan-dev07 |
| Last updated | 2026-12-24T12:10+07:00 |
| Updated by | Antigravity |
| Phạm vi | Kiến trúc phân tầng, luồng dữ liệu, ranh giới thư mục và rủi ro |

## 1. Khảo sát dự án hiện có
- **Trang công khai:** `index.html` (1.527 dòng) + `js/pages/home.page.js` (1.642 dòng).
- **Trang quản trị:** `admin.html` (493 dòng) + `js/pages/admin.page.js` (797 dòng).
- **Cấu hình & API:** `js/config/env.js`, `js/api/auth.api.js`, `js/api/media.api.js`, `js/api/news.api.js`, `js/api/teachers.api.js`.
- **Database:** `backend/schema.sql` (hiện 0 byte — xử lý ở Giai đoạn 2).
- **Vấn đề kỹ thuật phát hiện:**
  1. `README.md` có ghi chú mật khẩu Gmail dạng plaintext.
  2. `js/pages/admin.page.js` bị khai báo lặp 2 lần 3 hàm preview giáo viên (dòng 674–732 và 736–796).
  3. `index.html` chưa nạp `news.api.js` và `teachers.api.js`, dẫn đến `home.page.js` truy vấn `supabaseClient` trực tiếp.
  4. `.gitignore` lặp dòng `video/videotestapp.mp4`; còn ảnh chưa tham chiếu (`hovietquantam..jpg`, `hovietquantamnew.jpg`, `lenguyenthanhthao.jpg`, `lethinghiem - Sao chép (2).jpg`) và `video/videotestapp.zip` (chỉ dọn sau khi chủ dự án xác nhận).

## 2. Kiến trúc & luồng dữ liệu

```mermaid
flowchart TD
    subgraph Client["GitHub Pages (Static Web)"]
        PUB["index.html + home.page.js"]
        ADM["admin.html + admin.page.js"]
        API["js/api/ (auth, media, news, teachers)"]
        ENV["js/config/env.js"]
    end

    subgraph Cloud["Backend & Dịch vụ ngoài"]
        SB_AUTH["Supabase Auth (MFA/AAL2)"]
        SB_DB["Supabase DB (news_posts, teachers, RPC)"]
        SB_ST["Supabase Storage (news-media WebP)"]
        CLD["Cloudinary (Video Unsigned)"]
        GAS["Google Apps Script (Sheets)"]
    end

    PUB --> API
    ADM --> API
    API --> ENV
    API --> SB_AUTH
    API --> SB_DB
    API --> SB_ST
    API --> CLD
    PUB -->|"POST Lead (no-cors)"| GAS
```

## 3. Cây thư mục và ranh giới
| Thư mục | Trách nhiệm | Được phụ thuộc vào |
| --- | --- | --- |
| `js/config/` | Khởi tạo `supabaseClient` & `CLOUDINARY_CONFIG` | CDN Supabase |
| `js/utils/` | Tiện ích dùng chung (thoát ký tự HTML `escapeHtml`, lọc URL an toàn `escapeAttrUrl`) | Không |
| `js/api/` | Giao tiếp dữ liệu (Auth, DB, Storage, Cloudinary); **không chạm DOM** | `js/config/` |
| `js/data/` | Dữ liệu tĩnh dự phòng & hằng số trang chủ (`home.data.js`) | Không |
| `js/modules/` | Module tính năng độc lập (`lead`, `news`, `teachers`, `chatbox`) | `js/api/`, `js/data/`, `js/utils/` |
| `js/pages/` | Điều khiển giao diện, sự kiện khởi tạo theo từng trang | `js/modules/`, `js/api/`, `js/data/`, `js/utils/`, `js/config/` |
| `backend/` | Lưu trữ SQL schema, RPC, RLS policies | Supabase PostgreSQL |
| `images/` | Tài nguyên ảnh tĩnh | Không |
| `video/` | Tài nguyên video tĩnh mẫu | Không |
| `docs/` | Tài liệu dự án theo chuẩn Lite Mode | Không |

## 4. Quyết định thiết kế
| Mã | Quyết định | Vì sao | Đánh đổi | Trạng thái |
| --- | --- | --- | --- | --- |
| **DEC-001** | Giữ kiến trúc Serverless tĩnh (GitHub Pages + Supabase + Cloudinary) | Chi phí 0đ, tách biệt public và admin | Phụ thuộc cấu hình RLS trên Supabase | Đã duyệt |
| **DEC-002** | `index.html` dùng chung `news.api.js` và `teachers.api.js` | Một nguồn gọi API duy nhất cho toàn dự án | Thêm 2 thẻ `<script>` ở `index.html` | Đã duyệt |
| **DEC-003** | Lưu tài liệu chính tại `docs/` ở gốc dự án, đưa `Vibe Coding/` vào `.gitignore` | Gọn repo, tách kit tham khảo khỏi code sản phẩm | Không dùng hook provenance tự động ở gốc nếu chưa cài | Đã duyệt |
| **DEC-004** | Tách `home.page.js` & thêm Import JSON | Giảm kích thước file chính, hỗ trợ phục hồi backup | Để sang Giai đoạn 4 | Đề xuất |

## 5. Rủi ro kỹ thuật
| Rủi ro | Mức ảnh hưởng | Cách kiểm chứng / giảm thiểu |
| --- | --- | --- |
| Lịch sử Git cũ từng có mật khẩu trong `README.md` | Cao | Gỡ ngay khỏi `README.md` hiện tại; chủ dự án đổi mật khẩu Gmail |
| `backend/schema.sql` chưa có nên chưa kiểm chứng được RLS ở mức SQL | Cao | Đối chiếu và lưu `schema.sql` ở Giai đoạn 2 (`TASK-007`) |
| `innerHTML` render dữ liệu DB/input có nguy cơ XSS nếu Admin bị chiếm quyền | Trung bình | Kiểm tra và bổ sung escape HTML ở Giai đoạn 2 (`TASK-008`) |
| `GOOGLE_SCRIPT_URL` dùng `no-cors` | Trung bình | Kiểm tra log thực tế trên Google Sheets khi QA (`TASK-011`) |

## Nguồn và phạm vi
- **Nguồn gốc:** Bản doc đã duyệt `project_docs_draft.md` và quyết định của chủ dự án ngày 2026-12-24.
- **Phạm vi:** Thiết kế kiến trúc và ranh giới module của `web_trungtamABC`.
