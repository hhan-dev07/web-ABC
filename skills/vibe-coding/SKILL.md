---
name: vibe-coding
description: "Apply the user's structured vibe coding workflow to software projects, with detailed per-step guides for define, design, plan, describe, generate, review, run, test, debug, refactor, commit, explain code, documentation, and completion. Use for project coding work or explicit vibe coding requests, not unrelated tasks or simple factual coding questions."
---

# Vibe Coding — quy trình theo từng thư mục

Skill này chuyển ghi chú của người dùng thành hướng dẫn thực hành. Mỗi thư mục đánh số chứa `GUIDE.md`: mục tiêu, đầu vào, các bước, đầu ra, tiêu chí chuyển bước và prompt mẫu. Chi tiết thực hành bổ sung là cách triển khai ghi chú, không phải bản chép nguyên văn ảnh.

## Nguyên tắc chung

- Hiểu bài toán trước khi code: What → Why → When / Where / Which → How.
- **Build MVP trước:** dựng luồng lõi (`nhận input → thực hiện chức năng chính → trả output + test đơn giản`) trước; chưa ưu tiên UI đẹp hoặc tính năng phụ.
- Chia project thành modules và milestones; mỗi prompt triển khai tập trung vào một nhiệm vụ (một module / một thay đổi mỗi lần).
- Xem đầu ra AI là chưa được xác minh cho đến khi có bằng chứng thích hợp.
- Chạy và kiểm tra sau mỗi thay đổi có ý nghĩa; giải thích được code đã dùng.
- Dùng thông tin hội thoại và repo trước khi hỏi. Không biến checklist thành bảng câu hỏi bắt buộc.
- Nếu chỉ yêu cầu PLAN, chưa viết code. Nếu đã giao triển khai, tiếp tục sau kế hoạch cần thiết.
- Dùng Git, giữ thay đổi có sẵn của người dùng. Commit theo phạm vi được giao; không tự cấp quyền push, merge hay deploy.
- Trả lời theo ngôn ngữ người dùng; mặc định tiếng Việt trong ngữ cảnh này.

## Những điều không được phép

- Không để AI tạo toàn bộ project rồi nộp trực tiếp mà không tự hiểu, không review và không kiểm chứng.
- Không dùng hoặc nộp code mà người thực hiện không giải thích được luồng xử lý và quyết định chính.
- Không bịa kết quả chạy/test, không che lỗi để pass check, không khai báo sai việc dùng AI hoặc đóng góp thực tế.

## Điều hướng

Mọi đường dẫn tính từ gốc repo (nơi có `AGENTS.md`), không tính từ thư mục skill.

Đọc hướng dẫn bước đang thực hiện và bước kế tiếp khi cần; không tải tất cả cho một sửa đổi nhỏ.

| Bước & Thư mục | Khi đọc | Kết quả chính | Kỹ năng bổ trợ (Companion Skills) |
| --- | --- | --- | --- |
| `docs/guides/01-define/GUIDE.md` | Bắt đầu project hoặc yêu cầu chưa rõ | Bài toán, phạm vi, tiêu chí đánh giá | `grill-me`, `to-spec`, `requirements-writer`, `humanizer` |
| `docs/guides/02-design/GUIDE.md` | Thiết kế giải pháp hoặc đổi kiến trúc | Architecture, models, data flow, interfaces | `domain-modeling`, `codebase-design`, `database-design`, `ui-mockup` |
| `docs/guides/03-plan/GUIDE.md` | Chia việc và xác định thứ tự | Modules, milestones, phụ thuộc, rủi ro | `to-tickets`, `strategic-compact` |
| `docs/guides/04-describe/GUIDE.md` | Bắt đầu một nhiệm vụ | Prompt nhỏ, rõ, kiểm chứng được | `grill-with-docs`, `strategic-compact` |
| `docs/guides/05-generate/GUIDE.md` | Viết code | Thay đổi có phạm vi rõ | `full-output-enforcement`, `clean-code`, `ui-ux-pro-max`, `impeccable`, `design-taste-frontend` |
| `docs/guides/06-review/GUIDE.md` | Kiểm tra code vừa tạo | Diff được review, giả định được kiểm tra | `code-review-skill` |
| `docs/guides/07-run/GUIDE.md` | Chạy ứng dụng/module | Bằng chứng code chạy | `qa` |
| `docs/guides/08-test/GUIDE.md` | Kiểm chứng hành vi | Kết quả kiểm tra và phạm vi bao phủ | `qa`, `tdd-workflow`, `dogfood` |
| `docs/guides/09-debug/GUIDE.md` | Có lỗi khi review/run/test | Nguyên nhân, sửa lỗi, kiểm chứng lại | `systematic-debugging`, `diagnosing-bugs`, `problem-solving-pro` |
| `docs/guides/10-refactor/GUIDE.md` | Cần cải thiện cấu trúc | Code dễ hiểu hơn, hành vi được giữ | `clean-code`, `codebase-design` |
| `docs/guides/11-commit/GUIDE.md` | Chốt phần việc đã xác minh | Commit đúng phạm vi khi được giao | `ship`, `pr` |
| `docs/guides/12-explain-code/GUIDE.md` | Giải thích/bàn giao module | Luồng code, quyết định, giới hạn | `humanizer` |
| `docs/guides/13-documentation/GUIDE.md` | Tạo/cập nhật tài liệu | Project_description.md, README.md, AI_Usage.md | `writing-for-agents`, `humanizer` |
| `docs/guides/14-definition-of-done/GUIDE.md` | Kiểm tra hoàn thành | Kết luận có bằng chứng | `verification-before-completion`, `ship`, `retro`, `dogfood` |
| `docs/guides/references/PROMPT_TEMPLATES.md` | Cần prompt mẫu dùng ngay | 4 mẫu chuẩn: Plan / Implement / Review / Debug | — |

## Cách nối các bước

Project mới: **Define → Design → Plan** trước khi code.

Mỗi module: **Describe → Generate → Review → Run → Test → Refactor nếu cần → Commit theo phạm vi được giao**. Sau refactor, kiểm tra lại hành vi chịu ảnh hưởng.

Có lỗi: chuyển sang **Debug**, rồi quay lại Review / Run / Test phù hợp. Debug là nhánh sửa lỗi; không bắt buộc khi mọi kiểm tra thành công.

Giải thích và cập nhật tài liệu trong quá trình làm, rồi dùng **Definition of Done** để bàn giao. Số thư mục giúp tra cứu, không buộc chờ đến bước 13 mới ghi tài liệu.

Project có sẵn hoặc sửa lỗi nhỏ: bắt đầu từ bước phù hợp, đọc tài liệu/code hiện có và giữ quy ước repo. Không làm lại Define, Design và Plan nếu đã đủ thông tin.

Đề tài AI/ML trong ảnh chỉ là gợi ý khi người dùng cần: optimization algorithms, CNNs, detection, RNNs, Transformers, LLMs, model pruning, quantization, knowledge distillation. Không tự chọn đề tài hoặc thêm các kỹ thuật này vào project khác.
