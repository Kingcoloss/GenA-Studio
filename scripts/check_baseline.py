#!/usr/bin/env python3
"""Check draft engineering-baseline consistency (not product CI or ISO assessment)."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
required = [
    "AGENTS.md", "CONTRIBUTING.md", ".gitignore",
    ".github/pull_request_template.md", ".github/ISSUE_TEMPLATE/change.md",
    ".github/ISSUE_TEMPLATE/defect.md", "docs/engineering/PROJECT_PLAN.md",
    "docs/engineering/ARCHITECTURE.md", "docs/engineering/QUALITY_PLAN.md",
    "docs/engineering/SECURITY_PLAN.md", "docs/engineering/RISK_REGISTER.md",
    "docs/engineering/TRACEABILITY.md", "docs/engineering/RELEASE_CHECKLIST.md",
    "docs/engineering/BACKLOG.md",
]
expected = {f"{p}-{i:02d}" for p, n in
            (("CORE", 10), ("WRI", 9), ("AST", 9), ("EDT", 10), ("NFR", 10))
            for i in range(1, n + 1)}
errors = [f"Missing {f}" for f in required if not (root / f).is_file()]
path = root / "docs/engineering/TRACEABILITY.md"
if path.is_file():
    rows = re.findall(r"^\| ((?:CORE|WRI|AST|EDT|NFR)-\d\d) \| ([MSC]) \| (.+?) \| (P[0-4]) \| (.+?) \| (.+?) \|$", path.read_text(encoding="utf-8"), re.M)
    ids = [r[0] for r in rows]
    if len(ids) != len(set(ids)):
        errors.append("Duplicate requirement IDs")
    if set(ids) != expected:
        errors.append(f"Missing IDs {sorted(expected - set(ids))}; unexpected IDs {sorted(set(ids) - expected)}")
    if any(r[-1] != "Pending" for r in rows):
        errors.append("Draft baseline must not claim implemented/passed requirements; use revised validator for approved baseline")
else:
    rows = []
for marker in ("ISO/IEC 29110", "ISO 9001:2026", "ISO/IEC 27001:2022", "ISO/IEC 27002:2022"):
    p = root / "docs/engineering/PROJECT_PLAN.md"
    if p.is_file() and marker not in p.read_text(encoding="utf-8"):
        errors.append(f"Missing standards baseline: {marker}")
if errors:
    print("\n".join(errors), file=sys.stderr)
    sys.exit(1)
print(f"OK: {len(required)} required files, {len(rows)} unique draft requirement IDs, standards references present.")
