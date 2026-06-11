# ConfServ meetings — Miro agendas & diagrams

**Effective:** 2026-05-27  
**Hub policy:** [`../../../rules/meeting-agenda-miro.md`](../../../rules/meeting-agenda-miro.md)  
**Board registry:** [`../reference/miro-boards.md`](../reference/miro-boards.md)

---

## ConfServ board (primary)

**Hotel Bardo / ConfServ pilot:** https://miro.com/app/board/uXjVHOd-buI=/

Use this board for **internal dailies**, **Larissa / client sessions**, and **journey / BEO flow diagrams** unless Barath asks for a separate board.

---

## Two layers (always)

| Layer | Where | Audience |
|-------|--------|----------|
| **Agenda (live)** | **Miro doc** on program board | Barath, Larissa, team on the call |
| **Git stub** | `meetings/.../agenda.md` | Link + 3–5 bullets; agents and offline search |
| **Technical tasks** | [`sessions/prabudeva/2026-05-19-internal-daily-tasks/`](../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md) | Engineering IDs, PRs — not in Miro agenda body |
| **After call** | `MEETING.md` + `.vtt` | Full decisions + technical follow-ups |

**Internal daily tone:** plain English, outcomes and decisions — same spirit as pre-2026 markdown agendas (no ticket spam in the Miro doc body).

**Client session tone:** follow **[`client-facing-communications.md`](client-facing-communications.md)** in Miro doc text.

---

## Workflow — internal daily

1. Run **`meetings/new-internal-daily-folder.ps1`** (creates Git folder).
2. **Miro:** `doc_create` on ConfServ board — short agenda (shipped / open / decide today / actions).
3. **Git:** fill **`agenda.md`** with Miro doc URL + board URL + bullet summary.
4. **Optional diagram** on same board if the call needs a new flow (e.g. customer journey update).
5. **After call:** VTT → **`MEETING.md`**; update task session READMEs.

**Legacy:** **`agenda-presentation.md`** is optional for Teams slides; prefer sharing the **Miro doc** on screen when possible.

---

## Workflow — client / Larissa session

1. Create dated folder: `YYYY-MM-DD_conf-serv-client-<topic>/`.
2. **Miro:** agenda doc on ConfServ board (homework, demo script with Ready? column, questions, actions).
3. **Diagrams:** customer journey, BEO section order, demo flow — same board, offset from existing items.
4. **Git:** **`agenda.md`** stub + links; **`README.md`** with Miro doc URL.
5. **After call:** `transcript.vtt` → **`MEETING.md`**.

**Example (2026-06-03):**  
- Miro doc: https://miro.com/app/board/uXjVHOd-buI=/?moveToWidget=3458764673436417445  
- Git: [`meetings/2026-06-03_conf-serv-client-hotel-bardo/agenda.md`](../meetings/2026-06-03_conf-serv-client-hotel-bardo/agenda.md)

---

## Diagram conventions (ConfServ)

| Diagram type | When | Tool |
|--------------|------|------|
| **Customer journey** (steps 1–10) | Client onboarding, Larissa sessions | `diagram_create` flowchart |
| **BEO section order** | Catalog / portal alignment | flowchart or stickies via `layout_create` |
| **Delphi ↔ portal handoff** | Internal architecture discussions | flowchart |

Keep **`MIRO-LAYOUT-DRAFT.md`** or meeting **`README.md`** updated with board links when a major diagram is added.

**Technical ERD / backend pull:** stay in Git **`flow/*.mmd`** (Mermaid Live) — not duplicated on Miro unless needed for a client workshop.

---

## Agent checklist

- [ ] Read **[`reference/miro-boards.md`](../reference/miro-boards.md)** for board URL  
- [ ] Create or update **Miro doc** before creating a long markdown agenda  
- [ ] Link Miro doc from **`agenda.md`** and meeting **`README.md`**  
- [ ] Place new diagrams on the **program board**, not a new board, unless user confirms  
- [ ] After call: **`MEETING.md`** + sessions — not only Miro

---

## Related

- [`meetings/README.md`](../meetings/README.md) — folder naming, index  
- [`knowledge-handbook.md`](knowledge-handbook.md) — layout  
- Hub: [`../../../rules/meeting-agenda-miro.md`](../../../rules/meeting-agenda-miro.md)
