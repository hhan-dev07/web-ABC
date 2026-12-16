# Kế hoạch Triển khai Hệ thống Quản trị & Thống kê Supabase - Trung Tâm ABC

Tài liệu hướng dẫn kỹ thuật chi tiết về việc tích hợp nền tảng cơ sở dữ liệu **Supabase** vào hệ sinh thái web tĩnh của **Trung Tâm ABC** trên nền tảng **GitHub Pages**.

---
S
## 1. TỔNG QUAN KIẾN TRÚC HỆ THỐNG

### 1.1. Mô hình Phân tách Kiến trúc
Hệ thống được thiết kế theo mô hình phi máy chủ (Serverless Architecture), vận hành trực tiếp trên nền tảng lưu trữ tĩnh miễn phí **GitHub Pages**, kết hợp với dịch vụ phụ trợ đám mây **Supabase (BaaS)**. Kiến trúc phân tách rạch ròi thành hai phân hệ độc lập:
- **Giao diện Phụ huynh (`index.html`):** Vận hành hoàn toàn công khai ở chế độ chỉ đọc (Read-only), không yêu cầu xác thực, tối ưu tốc độ tải trang qua CDN của GitHub Pages.
- **Giao diện Quản trị viên (`admin.html`):** Phân hệ kiểm soát nội dung bảo mật, độc lập hoàn toàn với trang chủ. Toàn bộ tính năng quản trị yêu cầu phiên xác thực hợp lệ từ Supabase Auth.

```text
+-----------------------------------------------------------------------+
|                         GITHUB PAGES HOSTING                          |
|                                                                       |
|  [ index.html ] - Công khai (Phụ huynh)                               |
|         │                                                             |
|         │ (1) SELECT (Public Anon Key)                                |
|         ▼                                                             |
|  [ admin.html ] - Bảo mật (Quản trị viên)                            |
|         │                                                             |
|         │ (2) Auth Check + CRUD Operations                            |
+---------┼─────────────────────────────────────────────────────────────+
          │
          ▼
+-----------------------------------------------------------------------+
|                           SUPABASE BACKEND                            |
|                                                                       |
|  ├── Supabase Auth (Quản lý phiên đăng nhập JWT)                      |
|  ├── Database (Bảng news_posts kèm RLS Policies)                      |
|  └── Storage (Bucket news-media chứa file ảnh/video)                  |
+-----------------------------------------------------------------------+
