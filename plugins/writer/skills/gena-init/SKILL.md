---
name: gena-init
description: "Preview a synthetic project without saving anything. ดูตัวอย่างโปรเจกต์. GenA Studio P0-A synthetic pilot only."
---

# ดูตัวอย่างโปรเจกต์ / gena-init

Stage: `project.init`. Bundle: `gena-writer`. This is a synthetic pilot, not a real project operation.

When the user asks for the stage, explain it is a fixed demo (`synthetic-story`), never a real project. If the host exposes trusted local execution and the owner permits it, resolve the installed package root from this skill's trusted installation location (not a model/user-supplied path). Invoke only the reviewed bundled runner with the literal stage argument:

```text
bun "<trusted installed package root>/runtime/run.mjs" project.init
```

Do not substitute the placeholder with arbitrary input or change arguments. Do not use shell interpolation, download code, register MCP, run a provider or read/write the user's project. If the host cannot demonstrate trusted execution, say `UNSUPPORTED_HOST` / "Host นี้ยังเรียก runtime ไม่ได้"; a text description is not runtime evidence. Return only the observed structured output and Thai summary. Record the actual tool/terminal event and exit status separately; never invent a receipt or claim host acceptance from a generated answer. Resume is diagnostic only; never run the next stage. Init is preview only; never persist.
