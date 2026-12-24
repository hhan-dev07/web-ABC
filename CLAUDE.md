@AGENTS.md
@rules/SOUL.md

## Riêng cho Claude Code
- Nguồn gốc duy nhất: `AGENTS.md`, `rules/`, `skills/`. Không sửa `.agents/` hay `.claude/skills/`; đó là bản sao sinh bằng `python scripts/sync_agents.py`.
- Sau khi sửa skill hoặc quy tắc, chạy `python scripts/sync_agents.py`, rồi `python scripts/sync_agents.py --check`.
- `experimental/` không thuộc bộ khung; chỉ đụng tới khi được giao.
