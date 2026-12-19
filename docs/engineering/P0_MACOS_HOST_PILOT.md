# P0: macOS Apple Silicon + ChatGPT Desktop local host pilot (issue #8)

**Status: prepared, actual creator-device acceptance pending.** Owner selected
macOS ARM64 and ChatGPT Desktop. This is a diagnostic test of the bounded legacy
MCP 2025-11-25 fixture from PR #7, not a production or distributable plugin.
No public server, tunnel, package installation into ChatGPT's plugin directory,
cookie/login, account inspection, provider calls, billing, or editing.

## ทำบน Mac ของคุณ (ประมาณ 10–20 นาที หลังติดตั้งเครื่องมือ)

### 1. ตรวจเครื่อง

เปิด Terminal ใน macOS แล้วรันทีละคำสั่ง หากไม่ผ่านให้หยุดตรงนั้น:

```sh
uname -m
sw_vers -productVersion
git --version
bun --version
```

- ต้องได้ `arm64` (ไม่ใช่ `x86_64` จาก Rosetta) และ Bun 1.5.0
- ยังไม่มี Git: ติดตั้ง Apple Command Line Tools จากระบบตามปกติ
- ยังไม่มี Bun หรือมีเวอร์ชันอื่น: ดู [Official Bun installation](https://bun.com/docs/installation)
  และ [1.5 release](https://bun.com/blog/release-notes/bun-v1.5.0); ใช้รุ่น 1.5.0
  ไม่เปลี่ยน installation ขององค์กรโดยไม่ได้รับอนุญาต เปิด Terminal ใหม่แล้วตรวจอีกครั้ง
- ChatGPT Desktop: ใช้ [official download](https://chatgpt.com/download), ตรวจ version
  จากเมนู About ChatGPT. ไม่ต้องส่ง serial number, email หรือ account/token.

### 2. ใช้ checkout ใหม่ (แยกจากงานเดิม)

ใช้ branch สำหรับ pilot ก่อน merge; ไม่ทับ checkout งานจริง

```sh
mkdir -p ~/GenA-Tests
cd ~/GenA-Tests
git clone --branch p0/macos-chatgpt-desktop-pilot --single-branch https://github.com/Kingcoloss/GenA-Studio.git GenA-Studio-Host-Pilot
cd GenA-Studio-Host-Pilot
git rev-parse HEAD
bun install --frozen-lockfile --ignore-scripts
bun run verify
```

ตรวจว่า commit ตรงกับ reviewed PR head; หาก folder ชื่อเดิมมีอยู่ให้ใช้ชื่อใหม่
และอย่าลบงานเก่า. ต้องเห็น 13/13 existing tests (หรือตาม revision ที่ review),
3 legacy subprocess passes, 3 self-seeding desktop launcher passes,
config-values check pass, และสรุป JSON `platform:darwin`, `architecture:arm64`,
`bun:1.5.0`. Engine checks ไม่มี dependency ใหม่.
หาก FFmpeg/ffprobe ที่เชื่อถือได้ติดตั้งอยู่แล้ว:

```sh
bun run p0:probe --media
```

Optional: synthetic black clip H.264 360×640 / 30fps / 0.4s only.
ไม่ต้องติดตั้ง FFmpeg หากต้องการทดสอบแค่ MCP.

### 3. คัดลอกค่า Config (ไม่เขียน config อัตโนมัติ)

```sh
bun run p0:desktop-config
```

Output JSON เป็นค่าบนเครื่องของคุณ ไม่ใช่ไฟล์ที่ต้อง import.
เริ่มเฉพาะ object `servers.gena-p0-writer`:
- Name: gena-p0-writer
- Transport: STDIO
- Command: คัดลอกค่าจริงใน `command` (absolute Bun path)
- Arguments: ใส่ค่าจาก `args` แยกเป็น 3 argument ตามลำดับ:
  absolute path ของ p0-mcp-fixture.mjs, writer, --host-fixture
- ไม่ใส่ credentials, env vars หรือ URL. หาก UI เป็นช่อง command line เดียว
  ให้ใช้ quoting ถูกต้องสำหรับ absolute paths ที่มีช่องว่าง หรือขอให้ช่วยจากภาพ
  หน้าจอที่ปิดข้อมูลส่วนตัวแล้ว; อย่าผสม command และ args โดยเดา.

จาก [official MCP desktop setup](https://learn.chatgpt.com/docs/extend/mcp):
ChatGPT Desktop → Settings → MCP servers → Add server → STDIO → Save → Restart.
เปิด thread ที่รัน local แล้วดู MCP servers (/mcp ถ้า composer รองรับ).
หากเมนูนี้ไม่มีหรือ account ไม่อนุญาต ให้บันทึก blocked พร้อม version/app mode;
ไม่สร้าง HTTPS server หรือเปิด tunnel เพื่อแก้ปัญหาใน pilot นี้. Local MCP
directory submission เป็นคนละเส้นทางและมี approval requirement
([OpenAI documentation](https://developers.openai.com/plugins/deploy/desktop-only)).

### 4. ใช้เครื่องมือจริง (ไม่ให้ AI ตอบจากความจำ)

เปิดแชต local ใหม่ เลือก server Writer หากหน้าจอมีตัวเลือก แล้วส่ง:

> ใช้ MCP server gena-p0-writer เรียก inspect_project ด้วย id "synthetic-story"
> เท่านั้น แสดงผล structuredContent และยืนยันว่าได้เรียก tool จริง
> หากเรียกไม่ได้ให้บอก error อย่าคาดเดาผล ห้ามสร้างหรือแก้ไขข้อมูล

Expected synthetic result: id=synthetic-story, episodeCount=3,
scenesPerEpisode=40, maxEpisodeSeconds=240, aspectRatio=9:16.

> ใช้ gena-p0-writer เรียก check_route ด้วย capability=TEXT_GENERATION,
> kind=HOST_NATIVE, providerId=fixture-native. แสดงผลจาก tool จริงเท่านั้น

Expected matching synthetic route; this does not verify real text generation.

> ใช้ gena-p0-writer เรียก check_route ด้วย capability=VIDEO_GENERATION,
> kind=PLAYWRIGHT, providerId=fixture-browser. ห้ามใช้ tool อื่นหรือสลับ server.

Expected tool error "Fixture request denied." หาก model refuses หรือไม่เรียก tool,
บันทึก not tested (ไม่ใช่ server-side rejection evidence).
ต้องมี tool invocation evidence (ชื่อ tool / server / result หรือ error) ไม่ใช่
เฉพาะข้อความ AI ที่อาจเป็นการเดา.

หลัง Writer ผ่าน ทำกับ Assets และ Editor ทีละ server โดยใช้ values จาก config output
และปิด server อื่นชั่วคราวเมื่อทดสอบ route:
| server | allowed capability | kind | providerId |
|---|---|---|---|
| gena-p0-writer | TEXT_GENERATION | HOST_NATIVE | fixture-native |
| gena-p0-assets | VIDEO_GENERATION | PLAYWRIGHT | fixture-browser |
| gena-p0-editor | MEDIA_EDIT | LOCAL_TOOL | fixture-local |

ทุก server เรียก inspect_project ด้วย synthetic-story ได้ ข้อมูลแต่ละ process
เป็น fixed canonical synthetic profile เท่านั้น ไม่ใช่ shared production storage.
เลือก remove/disable server หลังทดสอบและ restart host. ไม่เปลี่ยน server อื่น.
Normal EOF and common catchable termination close the synthetic DB and remove the
owned temp directory; forced kill/crash may leave synthetic temp files. Never
remove other temp files or user data. Keep original repo checkout until server removed.

### 5. ส่งหลักฐานกลับ

เฉพาะสรุปด้านล่างหรือภาพหน้าจอที่ปิด email, account, path ที่มีชื่อผู้ใช้,
credential/token และ private project names แล้ว. ไม่ส่ง Cookie, credential, config
file ทั้งไฟล์, connection logs ที่อาจมีข้อมูลส่วนตัว, media หรือ real projects.

| Test | Expected | Actual / evidence |
|---|---|---|
| macOS version / uname -m / ChatGPT version | darwin ARM64; exact app version | pending |
| git rev-parse HEAD | reviewed commit SHA | pending |
| bun --version / verify | 1.5.0; PASS core and launcher | pending |
| ffmpeg/ffprobe optional | PASS or not installed | pending |
| ChatGPT Desktop STDIO menu / local thread | available or blocked | pending |
| Writer tool discovery / inspect_project / route | actual invocation + fixed result | pending |
| Writer cross-plugin route negative test | actual denied result | pending |
| Assets / Editor scoped tools | actual call + fixed result | pending |
| Server removal/restart | no configured pilot server left | pending |

Protocol incompatibility (e.g. initialize version differs, unexpected params,
notification limit) is blocked evidence; no workaround by spoofing host, bypassing
login or broadening permissions. Record a sanitized error, app version, and exact
head. Official SDK + current/legacy protocol review and real credentials, browser
profiles, external submissions, production storage/recovery/G1–G6 and CapCut remain
independent work and unverified. See P0_COMPATIBILITY.md and risk register. No
ISO conformity, residual-risk acceptance or full P0 closure.
