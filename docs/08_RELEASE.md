# Phát hành và theo dõi

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Phát hành và theo dõi (`web-ABC`) |
| Created date | 2026-12-23 |
| Created by | HoangDang |
| Last updated | 2026-12-23T08:00+07:00 |
| Updated by | HoangDang |
| Phạm vi | Checklist triển khai GitHub Pages và theo dõi sau phát hành cho `web-ABC` |

## Trước phát hành
- [ ] Các tiêu chí `AC-001` đến `AC-008` đã có bằng chứng kiểm tra thật trong `06_VERIFICATION.md`.
- [ ] `python scripts/check_docs.py` và `python scripts/check_provenance.py` đều đạt (exit 0).
- [ ] `README.md` khớp cách chạy thật, không chứa mật khẩu/token bí mật.
- [ ] Đã kiểm tra RLS & chính sách Storage `news-media` trên Supabase (chỉ `aal2` được ghi/xóa).
- [ ] Đã xuất 1 bản sao lưu JSON từ `admin.html` trước khi đổi schema hoặc cập nhật lớn.
- [ ] Đã xác nhận `CLOUDINARY_CONFIG` và `GOOGLE_SCRIPT_URL` trỏ đúng môi trường triển khai.
- [ ] Đã có commit/tag rõ ràng để quay lại (rollback) nếu phát sinh lỗi trên GitHub Pages.

## Bản phát hành hiện hành / dự kiến
- Phiên bản / commit: `[cần điền]`
- Môi trường / nơi truy cập: GitHub Pages (`[cần điền URL]`)
- Chức năng bàn giao: Website công khai (`index.html`) và CMS quản trị (`admin.html`).
- Cách triển khai: Đẩy nhánh deploy lên GitHub Pages *(chỉ thực hiện khi HoangDang cho phép)*.
- Cách quay lại bản trước: Revert commit trên nhánh GitHub Pages; dữ liệu Supabase khôi phục từ bản backup JSON nếu cần.

## Vận hành CMS nhanh (tóm tắt)
- Tài liệu cũ `HUONG-DAN-ADMIN.md` vẫn được giữ nguyên tạm thời cho tới khi HoangDang quyết định gộp/xóa.
- Luồng chính của quản trị viên: Mở `admin.html` -> Đăng nhập email/mật khẩu -> Xác thực OTP 6 số -> Quản lý Tin tức / Giáo viên (có xem trước trước khi lưu) -> Xuất backup JSON định kỳ.

## Sau triển khai
| Luồng cần thử | Kết quả thực tế | Bằng chứng |
| --- | --- | --- |
| Tải trang `index.html` (desktop + mobile) | `[chưa chạy]` | `[chưa có]` |
| Tải tin tức & giáo viên từ Supabase | `[chưa chạy]` | `[chưa có]` |
| Gửi form đăng ký & chatbox | `[chưa chạy]` | `[chưa có]` |
| Đăng nhập `admin.html` với MFA TOTP | `[chưa chạy]` | `[chưa có]` |

## Nguồn và phạm vi
- **Đặc tả gốc:** Bộ mẫu `Vibe Coding` (`docs/08_RELEASE.md`) và hiện trạng `HUONG-DAN-ADMIN.md`.
- **Quyết định bổ sung:** Bổ sung checklist riêng cho GitHub Pages + Supabase + Cloudinary + Google Apps Script.
