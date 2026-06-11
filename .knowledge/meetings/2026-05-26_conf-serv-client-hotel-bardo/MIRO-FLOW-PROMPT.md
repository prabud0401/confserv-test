# Miro diagram prompt — ConfServ × Hotel Bardo customer flow

**Use for:** Larissa working session (26 May 2026) — Barath asked for a **mirror flow** to walk through visually during the call.

**Source agenda:** [`agenda.md`](agenda.md) · **Internal prep:** [`../2026-05-26_conf-serv-internal-daily/MEETING.md`](../2026-05-26_conf-serv-internal-daily/MEETING.md)

---

## Copy-paste prompt for Miro

Paste the block below into Miro AI / diagram tool (or give to a designer). Layout: **left → right swimlanes**, numbered journey steps, clean enterprise style (Blue Ocean / Highgate — blues, white background, minimal icons).

```
Create a horizontal flowchart for "Highgate Conference Services — Hotel Bardo pilot flow".

TITLE (top): ConfServ Customer Journey — Hotel Bardo (May 2026 pilot)

SWIMLANES (4 rows, left to right):
1. Delphi (system of record)
2. Conference Services (CS staff portal)
3. Customer (secure portal link)
4. ConfServ automation (AI extraction)

NUMBER EACH MAIN STEP (1–10) in large circles so Barath can say "step 3 of 10" during the call.

--- FLOW ---

STEP 1 [Delphi]: Definite booking exists in Delphi (prospect → definite lifecycle)
  → arrow labeled "Delphi sync / mirror pull"

STEP 2 [CS portal]: CS sees booking on Definite tab (Hotel Bardo only)
  → "Bookings list — future definites filtered by arrival date"

STEP 3 [CS portal]: CS opens booking → Event workspace (events + line items by BEO section)

STEP 4 [CS portal]: CS initiates customer — branded email with secure portal link (+ optional verification code)
  → note: "CS may forward email to planner; customer does not need staff login"

STEP 5 [Customer portal]: Customer opens link → Welcome → Upload document (PDF / Word / Excel, max 10 MB)
  → optional alt path dashed line: "CS uploads on behalf of customer"

STEP 6 [Automation]: AI extraction reads document — progress indicator ~1–2 min
  → outputs: events, sections, line items mapped to property catalog

STEP 7 [Customer or CS review]: Event mapping (if document events ≠ Delphi events)
  → "Fix gaps before line-item review"

STEP 8 [Review — THREE PANELS]:
  LEFT: Source document (exact uploaded PDF)
  CENTER: Delphi catalog sections (Setup, F&B, AV, Beverage, …)
  RIGHT: Extracted line items — approve / edit / drag to section
  → badges: "100% catalog match" vs "Needs review"
  → actions: Approve one · Approve section · Approve all · Apply

STEP 9 [CS portal]: Approved items land on Event workspace — grouped by section
  → History / Source tab shows snippet from original upload (audit trail)
  → NOTHING pushes to Delphi until CS manager approves (callout box)

STEP 10 [CS portal]: BEO draft preview on screen (NOT final Delphi export yet — out of scope)

--- CALLOUT BOXES (sticky notes) ---

YELLOW — "Questions for Larissa today":
• Who receives the portal link?
• Revised upload: replace vs merge vs version history?
• Approve whole sections vs every line?
• Customer simple journey vs CS full three-panel?
• Delphi section order when building BEO today?

RED — "Not in this phase":
• Live push back to Delphi / Opera
• E-sign, billing, PDF export generation
• Hotels beyond Hotel Bardo

GREEN — "Pain we solve":
• Today: customer emails PDF → CS re-types into Delphi → email ping-pong
• Target: upload once → review → approve → workspace with history

STYLE:
• Use rocket or journey metaphor for customer path (Barath referenced rocket-ship example)
• Rounded rectangles for process steps, diamonds only for "event mapping needed?"
• Arrows with short labels (max 5 words)
• Property name badge: "Hotel Bardo Savannah" on CS steps
• Keep readable on a single Miro board frame for screen share (1920×1080)
```

---

## Simpler one-liner (if Miro has character limit)

```
Flowchart: Delphi definite booking → CS initiates email → customer uploads BEO doc → AI extract → 3-panel review (source PDF | Delphi sections | line items) → CS approves → items in event workspace with source history → BEO draft preview. Number steps 1–10. Swimlanes: Delphi, CS, Customer, AI. Hotel Bardo pilot. Callout: no Delphi push yet.
```

---

## Reference (do not duplicate on board)

Full question list: [`agenda.md`](agenda.md) §4  
Legacy onboarding diagram: [`../../sessions/prabudeva/2026-05-19-task-04-larissa-onboarding-pack/LARISSA-WORKFLOW-DIAGRAM.md`](../../sessions/prabudeva/2026-05-19-task-04-larissa-onboarding-pack/LARISSA-WORKFLOW-DIAGRAM.md)
