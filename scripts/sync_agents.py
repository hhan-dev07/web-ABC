"""
Generate per-tool copies of the AI rules and skills from a single source.

Source (edit only these):
  skills/<name>/ -> .agents/skills/<name>/ (Codex, Antigravity), .claude/skills/<name>/ (Claude Code)
  AGENTS.md      -> .agents/rules/AGENTS.md
  rules/SOUL.md  -> .agents/rules/SOUL.md
  rules/DOCS.md  -> .agents/rules/DOCS.md

Only skills that exist in skills/ are touched. Skills installed by other tools
(e.g. `npx e2e init` -> .agents/skills/e2e/) are left alone. Each target keeps a
.vibe-managed list so skills removed from skills/ are cleaned up on the next sync.

Usage:
  python scripts/sync_agents.py          # overwrite the copies from the source
  python scripts/sync_agents.py --check  # report drift only; exit 1 on drift
"""

import argparse
import filecmp
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILL_SOURCE = ROOT / "skills"
SKILL_TARGETS = [ROOT / ".agents" / "skills", ROOT / ".claude" / "skills"]
FILE_TARGETS = [
    (ROOT / "AGENTS.md", ROOT / ".agents" / "rules" / "AGENTS.md"),
    (ROOT / "rules" / "SOUL.md", ROOT / ".agents" / "rules" / "SOUL.md"),
    (ROOT / "rules" / "DOCS.md", ROOT / ".agents" / "rules" / "DOCS.md"),
]
MANIFEST = ".vibe-managed"
IGNORE = shutil.ignore_patterns("__pycache__", "*.pyc")

# Windows consoles default to cp1252, which cannot print Vietnamese
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def source_skills() -> list:
    return sorted(p.name for p in SKILL_SOURCE.iterdir() if p.is_dir())


def managed_skills(target: Path) -> set:
    manifest = target / MANIFEST
    if not manifest.is_file():
        return set()
    return {line.strip() for line in manifest.read_text(encoding="utf-8").splitlines() if line.strip()}


def stale_skills(target: Path, skills: list) -> list:
    return sorted(name for name in managed_skills(target) - set(skills) if (target / name).exists())


def dirs_differ(src: Path, dst: Path) -> bool:
    if not dst.is_dir():
        return True
    cmp = filecmp.dircmp(src, dst, ignore=["__pycache__"])
    if cmp.left_only or cmp.right_only or cmp.funny_files:
        return True
    _, mismatch, errors = filecmp.cmpfiles(src, dst, cmp.common_files, shallow=False)
    if mismatch or errors:
        return True
    return any(dirs_differ(src / sub, dst / sub) for sub in cmp.common_dirs)


def find_drift() -> list:
    skills = source_skills()
    drift = []
    for target in SKILL_TARGETS:
        drift += [target / name for name in skills if dirs_differ(SKILL_SOURCE / name, target / name)]
        drift += [target / name for name in stale_skills(target, skills)]
    drift += [dst for src, dst in FILE_TARGETS
              if not dst.is_file() or not filecmp.cmp(src, dst, shallow=False)]
    return drift


def sync() -> int:
    skills = source_skills()
    for target in SKILL_TARGETS:
        target.mkdir(parents=True, exist_ok=True)
        for name in stale_skills(target, skills):
            shutil.rmtree(target / name)
        for name in skills:
            dst = target / name
            if dst.exists():
                shutil.rmtree(dst)
            shutil.copytree(SKILL_SOURCE / name, dst, ignore=IGNORE)
        (target / MANIFEST).write_text("\n".join(skills) + "\n", encoding="utf-8")
    for src, dst in FILE_TARGETS:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
    return len(skills)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true", help="Report drift only, write nothing")
    args = parser.parse_args()

    if args.check:
        drift = find_drift()
        for path in drift:
            print(f"LỆCH: {path.relative_to(ROOT)}")
        print("Đồng bộ." if not drift else "Chạy: python scripts/sync_agents.py")
        return 1 if drift else 0

    count = sync()
    print(f"Đã đồng bộ {count} skill vào {len(SKILL_TARGETS)} thư mục và {len(FILE_TARGETS)} file quy tắc.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
