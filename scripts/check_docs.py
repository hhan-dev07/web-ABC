"""Check change records against rules/DOCS.md (section 12).

Sources: rules/DOCS.md §12; runs/2026-11-17/01_docs_standard/PLAN.md

Usage (from anywhere):
    python scripts/check_docs.py                         # checks 1-4, 6-8; errors -> exit 1
    python scripts/check_docs.py --commits origin/main..HEAD   # also check 5 (Change: trailer)
    python scripts/check_docs.py --docs docs --prefix CHG      # other docs root / change ID prefix
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RECORD_DIRS = ("changes", "issues", "decisions", "audits")
VERBATIM = {"original", "reference", "templates"}
HEADER_FIELDS = ["Mã", "Loại", "Trạng thái", "Người yêu cầu", "Người chịu trách nhiệm", "Người thực hiện",
                 "Ngày tạo", "Ghi nhận Git đầu tiên", "Cập nhật lần cuối", "Nguồn", "Liên quan"]
AI_NAMES = re.compile(r"\b(claude|gpt|chatgpt|codex|gemini|copilot|antigravity|cursor|ai)\b", re.I)
DATE_SEG = re.compile(r"^\d{4}-\d{2}(-\d{2})?(-[a-z0-9]+)*$")
WORD_SEG = re.compile(r"^[a-z][a-z0-9]*(-[a-z0-9]+)*$")
UPPER_OK = {"README", "INDEX"}
LINK = re.compile(r"\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")


def git(*args: str) -> str:
    return subprocess.run(["git", "-c", "core.quotePath=false", *args], cwd=ROOT,
                          capture_output=True, text=True, encoding="utf-8", check=True).stdout


def header_field(head: str, name: str) -> str | None:
    m = re.search(rf"^\|\s*{re.escape(name)}\s*\|\s*(.*?)\s*\|\s*$", head, flags=re.M)
    return m.group(1) if m else None


def check(docs: Path, prefix: str, commits: str | None) -> list[str]:
    errors: list[str] = []
    err = lambda n, path, msg: errors.append(f"[{n}] {path}: {msg}")
    rel = lambda p: p.relative_to(docs).as_posix()
    entries = sorted(docs.rglob("*"))
    md_files = [p for p in entries if p.is_file() and p.suffix == ".md"]
    is_record = lambda r: r.split("/")[0] in RECORD_DIRS
    is_verbatim = lambda r: bool(VERBATIM & set(r.split("/")))
    id_re = re.compile(rf"\b({re.escape(prefix)}|ISS|DEC|AUD)-\d{{8}}-\d{{2}}\b")

    # 1. Broken relative links
    for f in md_files:
        r = rel(f)
        if is_verbatim(r):
            continue
        text = re.sub(r"`[^`\n]*`", "", re.sub(r"```.*?```", "", f.read_text(encoding="utf-8"), flags=re.S))
        for m in LINK.finditer(text):
            target = m.group(1).strip("<>")
            path = target.split("#")[0]
            if not path or re.match(r"^([a-z]+:|#)", target, flags=re.I):
                continue
            if not (f.parent / path).exists():
                err(1, r, f"link hỏng -> {target}")

    # 2. Names in record folders
    for p in entries:
        r = rel(p)
        parts = r.split("/")
        if not is_record(r) or len(parts) == 1 or "original" in parts[:-1]:
            continue
        stem, suffix = (p.stem, p.suffix) if p.is_file() else (p.name, "")
        if suffix != suffix.lower():
            err(2, r, "đuôi file phải viết thường")
        elif not (DATE_SEG.match(stem) or WORD_SEG.match(stem) or stem in UPPER_OK):
            err(2, r, "tên sai rules/DOCS.md mục 2 (tiếng Anh, chữ thường, gạch ngang, không đánh số đầu)")

    # 3, 4, 8. Header block, duplicate IDs, accountable person
    owner_of: dict[str, str] = {}
    change_ids: set[str] = set()
    for f in md_files:
        r = rel(f)
        if not is_record(r) or is_verbatim(r) or f.name in ("README.md", "INDEX.md"):
            continue
        head = "\n".join(f.read_text(encoding="utf-8").splitlines()[:60])
        missing = [n for n in HEADER_FIELDS if header_field(head, n) is None]
        if missing:
            err(3, r, f"thiếu trường: {', '.join(missing)}")
            continue
        m = id_re.search(header_field(head, "Mã"))
        if m:
            # The files of one issue/audit case share its ID; elsewhere an ID belongs to one file.
            parts = r.split("/")
            owner = "/".join(parts[:3]) if parts[0] in ("issues", "audits") else r
            seen = owner_of.setdefault(m.group(0), owner)
            if seen != owner:
                err(4, r, f"mã {m.group(0)} trùng với {seen}")
            if parts[0] == "changes":
                change_ids.add(m.group(0))
        if AI_NAMES.search(header_field(head, "Người chịu trách nhiệm")):
            err(8, r, "người chịu trách nhiệm phải là người thật")

    # 6. original/ edited after its first commit
    originals = [p for p in entries if p.is_file() and "original" in rel(p).split("/")[:-1]]
    if originals:
        try:
            out = git("log", "--diff-filter=M", "--name-only", "--format=", "--",
                      *[p.relative_to(ROOT).as_posix() for p in originals])
        except (OSError, subprocess.CalledProcessError):
            out = ""  # not a git repo yet: nothing committed, nothing to compare
        for line in sorted(set(filter(None, out.splitlines()))):
            err(6, line, "file nguyên văn đã bị sửa")

    # 7. Each day folder in changes/ has a README listing every file
    for d in entries:
        if not (d.is_dir() and re.fullmatch(r"changes/\d{4}-\d{2}/\d{4}-\d{2}-\d{2}", rel(d))):
            continue
        items = [p.name for p in d.iterdir() if p.is_file() and p.name != "README.md"]
        readme = d / "README.md"
        if items and not readme.is_file():
            err(7, rel(d), "thiếu README.md")
        elif items:
            text = readme.read_text(encoding="utf-8")
            for name in sorted(items):
                if f"({name})" not in text:
                    err(7, rel(readme), f"thiếu dòng cho {name}")

    # 5. Commits touching code carry "Change: <ID>" that exists in changes/
    if commits:
        docs_prefix = docs.relative_to(ROOT).as_posix() + "/"
        trailer = re.compile(rf"^Change:\s*({re.escape(prefix)}-\d{{8}}-\d{{2}})\s*$", flags=re.M)
        for sha in filter(None, git("rev-list", "--no-merges", commits).splitlines()):
            touched = filter(None, git("show", "--name-only", "--format=", sha).splitlines())
            if all(p.startswith(docs_prefix) for p in touched):
                continue
            refs = trailer.findall(git("show", "-s", "--format=%B", sha))
            if not refs:
                err(5, sha[:8], f'commit đụng code nhưng thiếu dòng "Change: {prefix}-..."')
            for cid in refs:
                if cid not in change_ids:
                    err(5, sha[:8], f"{cid} không có trong {docs_prefix}changes/")
    return errors


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--docs", default="docs", help="docs root, relative to the repo root")
    ap.add_argument("--prefix", default="CHG", help="change ID prefix")
    ap.add_argument("--commits", metavar="RANGE", help="git range for check 5, e.g. origin/main..HEAD")
    args = ap.parse_args()
    docs = (ROOT / args.docs).resolve()
    if not docs.is_dir():
        print(f"check_docs: không có thư mục {args.docs}, bỏ qua.")
        return 0
    errors = check(docs, args.prefix, args.commits)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        print(f"\n{len(errors)} lỗi tài liệu (xem rules/DOCS.md).", file=sys.stderr)
        return 1
    print(f"check_docs: sạch ({args.docs}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
