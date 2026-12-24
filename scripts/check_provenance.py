"""Check that every code file traces back to the Markdown spec it was built from.

Sources: runs/2026-11-15/01_controlled_vibe_kit/PLAN.md; AGENTS.md (Traceability).
Ported from the Lab 1 tool (team_plan_integrity.md §9.2), minus the ML run/checkpoint checks.

Usage (from anywhere):
    python scripts/check_provenance.py              # check; errors -> exit 1
    python scripts/check_provenance.py --strict     # "source changed" warnings also fail
    python scripts/check_provenance.py --add src/model.py --source "docs/02_REQUIREMENTS.md#FR-001" \
        --by Name --method ai-assisted --note "..."
    python scripts/check_provenance.py --ack src/model.py --by Name --note "re-reviewed after FR-001 changed"
    python scripts/check_provenance.py --ack all --by Name
    python scripts/check_provenance.py --move old/path.py new/path.py --by Name
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGISTRY = ROOT / "docs" / "provenance.json"
DESIGN = ROOT / "docs" / "03_DESIGN.md"
DOCS = ROOT / "docs"
HEADER_LINES = 15
MD_SECTION = "Nguồn và phạm vi"

# shortcut: code is recognised by suffix; add a suffix here when a project uses another language.
CODE_SUFFIXES = {".py", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".html", ".css", ".scss",
                 ".go", ".rs", ".java", ".kt", ".cs", ".php", ".rb", ".swift", ".c", ".h", ".cpp",
                 ".sql", ".sh", ".ps1"}
# The kit's own folders are not project code.
KIT_DIRS = {"skills", "scripts", "docs", "rules", "runs", "experimental", "dist", ".vite",
            ".agents", ".claude", ".githooks", ".git", "node_modules", ".venv", "venv", "__pycache__"}


def now_iso() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def sha256_file(path: Path) -> str:
    # Normalise line endings so a Windows checkout hashes the same as Linux.
    return hashlib.sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest()


def load_registry() -> dict:
    if not REGISTRY.is_file():
        return {"schema_version": 1, "entries": []}
    return json.loads(REGISTRY.read_text(encoding="utf-8"))


def save_registry(registry: dict) -> None:
    registry["entries"].sort(key=lambda e: e["path"])
    tmp = REGISTRY.with_name(REGISTRY.name + ".tmp")
    tmp.write_text(json.dumps(registry, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, REGISTRY)


def project_files() -> list[str]:
    """Tracked + untracked-but-not-ignored files; falls back to a walk outside a git repo."""
    try:
        out = subprocess.run(["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
                             cwd=ROOT, capture_output=True, check=True).stdout.decode("utf-8")
        paths = [p for p in out.split("\0") if p]
    except (OSError, subprocess.CalledProcessError):
        paths = [p.relative_to(ROOT).as_posix() for p in ROOT.rglob("*") if p.is_file()]
    return [p for p in paths if (ROOT / p).is_file()]


def code_files() -> list[str]:
    return sorted(p for p in project_files()
                  if Path(p).suffix.lower() in CODE_SUFFIXES and not KIT_DIRS & set(Path(p).parts))


def declared_dirs() -> list[str]:
    """Folders declared in 03_DESIGN.md: table rows whose first cell is a backticked path ending in '/'."""
    if not DESIGN.is_file():
        return []
    return re.findall(r"^\|\s*`([^`|]+/)`\s*\|", DESIGN.read_text(encoding="utf-8"), flags=re.M)


def check(registry: dict) -> tuple[list[str], list[str]]:
    errors, warnings = [], []
    entries = {e["path"]: e for e in registry.get("entries", [])}

    for path, entry in entries.items():
        if not (ROOT / path).is_file():
            errors.append(f"[nguồn gốc] {path}: có trong sổ đăng ký nhưng file không tồn tại (dùng --move nếu đã đổi chỗ)")
            continue
        if not entry.get("sources"):
            errors.append(f"[nguồn gốc] {path}: chưa ghi nguồn (sources)")
        head = (ROOT / path).read_text(encoding="utf-8", errors="replace").splitlines()[:HEADER_LINES]
        header = " ".join(line.split("Sources:", 1)[1] for line in head if "Sources:" in line)
        for src in entry.get("sources", []):
            if "external" in src:
                continue
            spath = ROOT / src["path"]
            if not spath.is_file():
                errors.append(f"[nguồn gốc] {path}: nguồn {src['path']} không tồn tại")
            elif src.get("sha256") != sha256_file(spath):
                warnings.append(f"[nguồn đã đổi] {path}: {src['path']} thay đổi sau lần rà gần nhất. "
                                f"Rà lại file rồi chạy --ack {path}")
            if src["path"] not in header:
                errors.append(f"[header] {path}: thiếu 'Sources: {src['path']}' trong {HEADER_LINES} dòng đầu")

    dirs = declared_dirs()
    for path in code_files():
        if path not in entries:
            errors.append(f"[nguồn gốc] {path}: chưa đăng ký. Dùng --add {path} --source <file.md>")
        if dirs and not any(("/" not in path if d == "./" else path.startswith(d)) for d in dirs):
            errors.append(f"[kiến trúc] {path}: nằm ngoài các thư mục khai báo trong docs/03_DESIGN.md "
                          f"({', '.join(dirs)})")

    for doc in sorted(DOCS.glob("*.md")) if DOCS.is_dir() else []:
        if MD_SECTION not in doc.read_text(encoding="utf-8"):
            errors.append(f"[tài liệu] {doc.relative_to(ROOT).as_posix()}: thiếu mục '{MD_SECTION}'")
    return errors, warnings


def parse_source(text: str) -> dict:
    if text.startswith("external:"):
        return {"external": text.split(":", 1)[1].strip()}
    path, _, section = text.partition("#")
    path = path.strip().replace("\\", "/")
    if not (ROOT / path).is_file():
        sys.exit(f"Nguồn không tồn tại: {path}")
    src = {"path": path, "sha256": sha256_file(ROOT / path)}
    if section:
        src["section"] = section.strip()
    return src


def cmd_add(registry: dict, args) -> None:
    path = args.add.replace("\\", "/")
    if not (ROOT / path).is_file():
        sys.exit(f"File không tồn tại: {path}")
    if any(e["path"] == path for e in registry["entries"]):
        sys.exit(f"{path} đã đăng ký; dùng --ack để ghi lần rà mới")
    if not args.source:
        sys.exit("Cần ít nhất một --source")
    registry["entries"].append({
        "path": path,
        "sources": [parse_source(s) for s in args.source],
        "method": args.method,
        "created_by": args.by,
        "recorded_at": now_iso(),
        "note": args.note or "",
        "reviews": [],
    })
    save_registry(registry)
    print(f"Đã đăng ký {path}")


def cmd_ack(registry: dict, args) -> None:
    target = args.ack.replace("\\", "/")
    targets = [e for e in registry["entries"] if target in ("all", e["path"])]
    if not targets:
        sys.exit(f"Không tìm thấy {target} trong sổ đăng ký")
    for entry in targets:
        changed = []
        for src in entry.get("sources", []):
            if "path" in src and (ROOT / src["path"]).is_file():
                new = sha256_file(ROOT / src["path"])
                if src.get("sha256") != new:
                    changed.append(src["path"])
                    src["sha256"] = new
        if changed or target != "all":
            entry.setdefault("reviews", []).append(
                {"at": now_iso(), "by": args.by, "sources_changed": changed, "note": args.note or ""})
            print(f"Đã ghi lần rà {entry['path']}: {', '.join(changed) or 'nguồn không đổi'}")
    save_registry(registry)


def cmd_move(registry: dict, args) -> None:
    old, new = (p.replace("\\", "/") for p in args.move)
    if not (ROOT / new).is_file():
        sys.exit(f"File đích không tồn tại: {new}")
    matches = [e for e in registry["entries"] if e["path"] == old]
    if len(matches) != 1 or any(e["path"] == new for e in registry["entries"]):
        sys.exit("Đường dẫn cũ chưa đăng ký hoặc đường dẫn mới đã đăng ký")
    matches[0]["path"] = new
    matches[0].setdefault("reviews", []).append(
        {"at": now_iso(), "by": args.by, "sources_changed": [], "note": f"Moved {old} -> {new}: {args.note or ''}"})
    save_registry(registry)
    print(f"Moved {old} -> {new}")


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--strict", action="store_true", help="treat warnings as errors")
    ap.add_argument("--add", metavar="PATH", help="register a new file (path from the repo root)")
    ap.add_argument("--source", action="append", metavar="PATH[#section] | external:description")
    ap.add_argument("--method", default="ai-assisted", choices=["manual", "ai-assisted", "generated-by-script"])
    ap.add_argument("--ack", metavar="PATH|all", help="record a re-review after a source changed")
    ap.add_argument("--move", nargs=2, metavar=("OLD", "NEW"), help="update the path of a moved file")
    ap.add_argument("--by", help="who did it (required with --add/--ack/--move)")
    ap.add_argument("--note")
    args = ap.parse_args()

    registry = load_registry()
    if args.add or args.ack or args.move:
        if not args.by:
            sys.exit("Cần --by <tên người thực hiện>")
        (cmd_add if args.add else cmd_ack if args.ack else cmd_move)(registry, args)
        return 0

    errors, warnings = check(registry)
    for m in warnings:
        print("WARN ", m)
    for m in errors:
        print("ERROR", m)
    failed = bool(errors) or (args.strict and bool(warnings))
    print(f"{'FAIL' if failed else 'PASS'} — {len(errors)} lỗi, {len(warnings)} cảnh báo")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
