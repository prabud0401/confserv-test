# Runbook — Create Event Portal journey on Miro (2026-06-04)

**Target board (existing):** https://miro.com/app/board/uXjVHOd-buI=/

---

## Blocker in Cursor (2026-06-04)

1. **Miro MCP** is installed as a plugin but **not enabled** in this workspace (`CallMcpTool` → only `cursor-ide-browser` available).
2. **Browser** opens the board but shows **BlueOcean private board — sign in** (no edit access without your Miro session).

---

## Option A — Recommended: Enable Miro MCP in Cursor (2 minutes)

1. **Cursor** → **Settings** → **MCP** (or **Features** → **MCP**).
2. Find **Miro** plugin → **Enable** → complete **Sign in to Miro** when prompted.
3. Start a **new chat** and paste:

```
/miro:diagram https://miro.com/app/board/uXjVHOd-buI=/

Create a left-to-right flowchart for the Hotel Bardo Event Portal journey.

Use the Mermaid in:
.knowledge_confserv/MIRO_DIAGRAM_Event_Portal_Journey.mmd

Place the diagram at x=8000, y=0 (away from existing widgets). Title: "Event Portal Journey — Steps 1-23 (2026-06-04)".

Then create a companion document:

/miro:doc https://miro.com/app/board/uXjVHOd-buI=/

Title: Event Portal — Swimlane stickies (paste reference)

Content: copy Section 2 from MIRO_FLOW_Hotel_Bardo_Event_Portal.md (all 23 steps + B1-B6 branches + status tags).
```

4. After creation, add rows to `reference/miro-boards.md` under **Items on board**.

---

## Option B — Sign in via Cursor browser, then ask agent

1. In Cursor, open **Browser** (side panel).
2. Go to https://miro.com/app/board/uXjVHOd-buI=/ and **Sign in** with your BlueOcean Miro account.
3. Reply in chat: **"Miro signed in — create the diagram now"** (with Miro MCP enabled).

---

## Option C — Manual in Miro UI

1. Open board in your browser (logged in).
2. **Create new** → **Diagram** → paste contents of `MIRO_DIAGRAM_Event_Portal_Journey.mmd` if Miro supports Mermaid import, OR use **AI diagram** with this one-line prompt:

```
Flowchart LR: Hotel Bardo Event Portal — Delphi booking confirmed -> Staff Initiate -> Email with portal link top -> Customer opens portal -> schedule panel -> workspace fill items -> optional AI extract -> submit -> staff approve -> Delphi write-back. Mark steps 8,10,18,19,20,22,23 as NOT BUILT.
```

3. Add a **Frame** titled `Event Portal Journey (Jun 2026)` and place stickies from `MIRO_FLOW_Hotel_Bardo_Event_Portal.md` Section 2.

---

## Files prepared for import

| File | Purpose |
|------|---------|
| `requirements/MIRO_FLOW_Hotel_Bardo_Event_Portal.md` | Full swimlane spec (23 steps + branches) |
| `MIRO_DIAGRAM_Event_Portal_Journey.mmd` | Mermaid for `diagram_create` |
| `requirements/SRS_Hotel_Bardo_Event_Portal.md` | Source of truth for APIs/status |

---

## Suggested board layout (next to existing journey)

Place new content **to the right** of widget `3458764673274872222` (Steps 1-10 diagram):

- **x ≈ 6000–9000**, **y ≈ 0**
- Frame: 5000 × 3000 px
- Title bar sticky: `Event Portal — Hotel Bardo Pilot (Jun 2026)`
- Legend: `[BUILT]` green · `[PARTIAL]` yellow · `[NOT BUILT]` red
