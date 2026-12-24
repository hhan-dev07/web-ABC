# Phát hành và kiểm tra sau triển khai

## 0. Thông tin tài liệu

| Trường | Nội dung |
| --- | --- |
| Name | Phát hành và kiểm tra sau triển khai |
| Created date | 2026-12-24 |
| Created by | hhan-dev07 |
| Last updated | 2026-12-24T12:10+07:00 |
| Updated by | Antigravity |
| Phạm vi | Checklist phát hành lên GitHub Pages |

## Checklist trước khi phát hành (Giai đoạn 5)
- [ ] `README.md` sạch, không chứa thông tin nhạy cảm
- [ ] `git status` không theo dõi `.env`, `Vibe Coding/` hoặc file tạm
- [ ] Toàn bộ file JS vượt qua `node --check`
- [ ] Hoàn thành kiểm thử thực tế (`AC-001`..`AC-007`) và ghi vào `docs/06_VERIFICATION.md`
- [ ] `backend/schema.sql` đã đồng bộ với Supabase thực tế
- [ ] Chủ dự án (`hhan-dev07`) đã duyệt và xác nhận triển khai

## Nguồn và phạm vi
- **Nguồn gốc:** Mẫu `Vibe Coding/workflow/docs/08_RELEASE.md`.
- **Phạm vi:** Quy trình kiểm tra trước khi đẩy nhánh triển khai GitHub Pages.
