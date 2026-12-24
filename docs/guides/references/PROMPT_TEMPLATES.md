# Bộ 4 Prompt Template Chuẩn

Dùng nhanh cho 4 giai đoạn cốt lõi khi làm việc với AI: **Plan → Implement → Review → Debug**. Điền thông tin dự án thật vào các phần `[...]`; giữ đúng ràng buộc đầu ra để dễ kiểm chứng.

---

## 1. Plan (chưa viết code)

```text
Bạn đang ở bước lập kế hoạch (CHƯA viết code).

Mục tiêu: [...]
Input / Output chính: [...]
Core features (MVP): [...]
Constraints (công nghệ, thời gian, môi trường, ngoài phạm vi): [...]

Hãy đề xuất:
1. System architecture (thành phần và luồng dữ liệu ngắn gọn).
2. Modules (mục tiêu, input/output, interface/contract từng module).
3. Milestones — ưu tiên MVP trước (Milestone 1: input → chức năng chính → output + test đơn giản; chưa ưu tiên UI đẹp hoặc tính năng phụ).
4. Technical risks (rủi ro, mức ảnh hưởng, cách kiểm chứng/giảm thiểu).

Không viết code ở bước này. Chỉ hỏi lại điểm thiếu làm thay đổi phạm vi hoặc kiến trúc.
```

---

## 2. Implement (1 module / 1 thay đổi mỗi lần)

```text
Chỉ triển khai MỘT module / MỘT thay đổi cho lần này.

Module: [tên module / file liên quan]
Mục tiêu: [một câu cụ thể]
Input / Output: [...]
Interface / Contract: [...]
Constraints (phạm vi file được sửa, ngoài phạm vi, quy ước repo): [...]

Đầu ra bắt buộc:
1. Code hoàn chỉnh trong phạm vi module đã nêu (không thêm tính năng phụ).
2. Error handling cho các đầu vào lỗi/thiếu liên quan.
3. Unit tests gồm tối thiểu:
   - Normal case (luồng hợp lệ).
   - Invalid / edge case (dữ liệu sai, rỗng, biên).

Cuối phản hồi, ghi rõ file đã sửa, giả định còn lại và lệnh chạy test thật.
```

---

## 3. Review (Issue + Severity + Fix)

```text
Hãy review thay đổi hiện tại (diff / file đính kèm) đối chiếu với yêu cầu và contract.

Kiểm tra đủ 6 khía cạnh:
1. Logic (đúng yêu cầu, nhánh điều kiện, trạng thái).
2. Edge cases (rỗng, sai kiểu, biên, trùng lặp, lỗi mạng/IO).
3. Security (input validation, rò rỉ bí mật, phân quyền, injection nếu có).
4. Performance (vòng lặp/truy vấn thừa, tài nguyên không giải phóng).
5. Readability (đặt tên, cấu trúc, độ phức tạp, dễ bảo trì).
6. Tests (có kiểm tra hành vi quan trọng, normal + invalid/edge case hay chưa).

Đầu ra theo bảng:
| # | Khía cạnh | Issue (file:line nếu có) | Severity (High/Medium/Low) | Fix đề xuất |
| --- | --- | --- | --- | --- |

Cuối cùng ghi rõ những gì review tĩnh chưa chứng minh được (cần xác minh bằng Run/Test).
```

---

## 4. Debug (Ranked Hypotheses + Minimal Fix)

```text
Hãy debug có hệ thống dựa trên bằng chứng sau (chưa đoán mò sửa nhiều chỗ):

Expected behavior: [...]
Actual behavior: [...]
Error message / log: [...]
Relevant code (file/hàm): [...]
Environment (OS, runtime, phiên bản, dịch vụ): [...]
Recent changes (diff gần nhất): [...]

Yêu cầu phân tích:
1. Phân tích nguyên nhân gốc dựa trên bằng chứng hiện có.
2. Xếp hạng giả thuyết từ khả năng cao nhất đến thấp nhất (H1, H2, H3...).
3. Với mỗi giả thuyết, nêu cách kiểm tra nhỏ nhất để xác nhận hoặc bác bỏ.
4. Đề xuất bản sửa nhỏ nhất (minimal fix) cho giả thuyết đã xác nhận và cách kiểm tra lại không gây lỗi lan (regression test).
```
