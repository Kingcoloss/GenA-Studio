/** Equivalent engineering-baseline consistency guard; run with Bun. */
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { verifyRiskControls } from "./check-risk-controls.mjs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const required = [
  "AGENTS.md", "CONTRIBUTING.md", ".gitignore",
  ".github/pull_request_template.md", ".github/ISSUE_TEMPLATE/change.md",
  ".github/ISSUE_TEMPLATE/defect.md", "docs/engineering/PROJECT_PLAN.md",
  "docs/engineering/ARCHITECTURE.md", "docs/engineering/QUALITY_PLAN.md",
  "docs/engineering/SECURITY_PLAN.md", "docs/engineering/RISK_REGISTER.md",
  "docs/engineering/TRACEABILITY.md", "docs/engineering/RELEASE_CHECKLIST.md",
  "docs/engineering/BACKLOG.md", "docs/engineering/ENGINEERING_STANDARDS.md",
  "docs/engineering/PREMERGE_RISK_TREATMENT.md", "docs/engineering/RISK_TREATMENT_PLAN.json", "scripts/check-risk-controls.mjs",
  "docs/engineering/CREATOR_EXPERIENCE.md", "docs/engineering/adr/0003-creator-workflow-storyboard.md",
  "docs/engineering/THREAT_MODEL.md", "docs/engineering/FOUNDATION_REVIEW.md", "SECURITY.md",
  "contracts/v1/tools.json", ".github/workflows/foundation.yml",
  "docs/engineering/P0_COMPATIBILITY.md", "scripts/p0-fixture-data.mjs",
  "scripts/p0-mcp-fixture.mjs", "scripts/p0-probe.mjs",
  "docs/engineering/adr/0004-plugin-first-host-agnostic.md",
  "docs/engineering/SRS.md", "docs/engineering/SYSTEM_DESIGN.md",
  "docs/engineering/COMPLIANCE_DELTA.md",
  "docs/engineering/P0_A_PLUGIN_PACKAGES.md", "contracts/v1/stages.json",
  "scripts/check-p0-packages.mjs", "scripts/p0-packages.mjs"
];
const exists = name => existsSync(path.join(root, name)) && statSync(path.join(root, name)).isFile();
const expected = new Set(Object.entries({ CORE: 11, WRI: 10, AST: 12, EDT: 11, NFR: 13 })
  .flatMap(([prefix, n]) => Array.from({ length: n }, (_, i) => prefix + "-" + String(i + 1).padStart(2, "0"))));
const errors = required.filter(f => !exists(f)).map(f => "Missing " + f);
const trace = "docs/engineering/TRACEABILITY.md";
const rows = exists(trace)
  ? [...readFileSync(path.join(root, trace), "utf8").matchAll(/^\| ((?:CORE|WRI|AST|EDT|NFR)-\d\d) \| ([MSC]) \| (.+?) \| (P[0-4]) \| (.+?) \| (.+?) \|$/gm)]
  : [];
const ids = rows.map(r => r[1]);
const unique = new Set(ids);
if (ids.length !== unique.size) errors.push("Duplicate requirement IDs");
const missing = [...expected].filter(id => !unique.has(id));
const extra = [...unique].filter(id => !expected.has(id));
if (missing.length || extra.length) errors.push("Missing IDs " + JSON.stringify(missing) + "; unexpected IDs " + JSON.stringify(extra));
if (rows.some(row => row[6] !== "Pending")) errors.push("Draft baseline must not claim implemented/passed requirements; revise the validator for an approved baseline");
const plan = "docs/engineering/PROJECT_PLAN.md";
if (exists(plan)) {
  const content = readFileSync(path.join(root, plan), "utf8");
  for (const ref of ["ISO/IEC 29110", "ISO 9001:2026", "ISO/IEC 27001:2022", "ISO/IEC 27002:2022"]) {
    if (!content.includes(ref)) errors.push("Missing standards baseline: " + ref);
  }
}
try { verifyRiskControls(root, unique); } catch (e) { errors.push(String(e.message ?? e)); }
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("OK: " + required.length + " required files, " + rows.length + " unique draft requirement IDs, standards references present.");
