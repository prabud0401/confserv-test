# ConfServ Internal Daily
## 19 May 2026

**Presenter:** Prabudeva  
**Time:** ~10:45–11:15 PM  
**Context:** Post–Hotel Bardo client call (18 May)

---

<!-- SLIDE 1 — Title (duplicate for PPT cover) -->

# ConfServ Internal Daily
### 19 May 2026

---

<!-- SLIDE 2 — Agenda -->

# Today’s agenda

1. Carry-over from last internal  
2. Hotel Bardo client debrief  
3. Engineering status  
4. Discussion topics  
5. Action items  

---

<!-- SLIDE 3 — Carry-over (18 May) -->

# 1. Carry-over — 18 May internal

**Demo & UX**
- Source PDF/email **first** (right); fields left — not BEO preview first  
- **Hotel Bardo only** in demo — hide other properties  
- **8 sample files** — show extracted vs source in UI  
- **No live AI wait** on client calls — pre-open tabs  

**Still open**
- Per-event upload in multi-event UI  
- Sasindu console portal access confirmed?  
- Staffing: Hassan bandwidth; hire 1–2 for ConfServ  

---

<!-- SLIDE 4 — Carry-over (older) -->

# 1. Carry-over — earlier internals

- Internal portal chrome — enterprise patterns; client stays warmer  
- Persistence (SQL vs JSON) — blocking deploy?  
- BEO mapping / tasks alignment  
- Booking job DDL on dev DB — applied?  

---

<!-- SLIDE 5 — Hotel Bardo context -->

# 2. Hotel Bardo — client call (18 May)

**Larissa / hotel**
- First pilot walkthrough — positive on direction  
- Delphi **catalog hygiene** is critical (~1500+ setup rows)  
- Wants less email ping-pong; portal for details  
- Weekly working sessions + **Ileana** on hotel side  

**Flow we showed**
Delphi booking → CS initiate → portal link → upload or manual → AI extract → hotel review → sign → Delphi  

---

<!-- SLIDE 6 — Hotel Bardo actions -->

# 2. Hotel Bardo — our actions

| Topic | Action |
|-------|--------|
| Weekly cadence | Schedule series — owner? |
| Portal link | Send this week — **which URL / booking?** |
| Delphi catalog | Send setup spreadsheet; hotel marks keep/merge/inactivate |
| Workflow | Send questionnaire (auto-accept vs manual) |
| Email samples | Feed 8-file pilot set |
| Special requests | Accept/reject + messaging — MVP vs roadmap |
| Draft BEC | When Delphi pricing exists — roadmap |

**Delphi options file (SharePoint):**  
`Delphi_BEO_PropertyOptions_Hotel_Bardo_Savannah.xlsx`  
(HighgateConfServ site)

---

<!-- SLIDE 7 — Internal debrief -->

# 2. Internal debrief (after client left)

- **Hassan + Prabudeva** — selective Delphi fields; section-by-section extract (setup first); JSON per job  
- **Kasun** — auth, production deploy, tables from Delphi pull  
- **Prabudeva** — migrations ready; fine-tune before schema deploy  

---

<!-- SLIDE 8 — Engineering done -->

# 3. Engineering — done (19 May)

**Prabudeva — repo cleanup (all three repos)**
- Backend: accept/changelog shared; orphan fixtures removed  
- Frontend: orphan pages removed; **ConfServInbox** canonical  
- Automation: duplicate payloads removed  

**Also on dev**
- Item accept + last-change API/UI  
- Client portal: landing → events → extraction → submit  
- Initiate modal + email thread in admin workspace  

---

<!-- SLIDE 9 — Engineering discuss -->

# 3. Engineering — discuss today

| Area | Owner | Question |
|------|-------|----------|
| Deploy | Kasun | Prod link for Larissa — blockers? |
| Inbox / sync | Prabudeva | Property filter + Delphi sync |
| Delphi mirror | Hassan | Property → booking → events |
| Legacy route | Prabudeva | Deprecate old sync endpoint? |

---

<!-- SLIDE 10 — Ship this week -->

# 4A. Ship this week

- **Portal link to Larissa** — URL, booking, mock vs live?  
- **Delphi export** — Excel pack ready to send?  
- **Source-first UI** — attachment tab default (client + admin)  
- **Weekly Bardo session** — date, attendees, session 2 agenda  

---

<!-- SLIDE 11 — Product questions -->

# 4B. Product open questions

- Which events get a BEO? (1:1 vs many:1)  
- CS buckets (signed / initiated / engaged) — where in UI today?  
- Delphi cleanup process — hotel marks → bulk inactivate — who owns?  
- Field synonyms for extraction (room vs venue) — Hassan  

---

<!-- SLIDE 12 — Demo -->

# 4C. Demo discipline

- Tab-through script — **no live extraction wait**  
- 8 files — status list; attachments visible in UI?  
- **Skip Miro** unless client asks  

---

<!-- SLIDE 13 — Capacity -->

# 4D. Team capacity

- Prabudeva: repo hygiene done — bandwidth for features this week?  

---

<!-- SLIDE 14 — Actions -->

# 5. Action items

| Owner | Action | When |
|-------|--------|------|
| **Barath** | Weekly Bardo series + Ileana | This week |
| **Prabudeva** | Source-first UI; Bardo-only data | |
| **Prabudeva / Hassan** | Delphi spreadsheet to Larissa | This week |
| **Kasun** | Deploy + auth for portal link | |
| **Sasindu** | Pre-staged demo tabs | Before next client |
| **Team** | VTT + MEETING.md after call | EOD |

---

<!-- SLIDE 15 — Close -->

# Questions & notes

_Discussion / decisions captured in `agenda.md` §6 after the call_

**Reference (not on slides):**  
Full detail → `agenda.md` in this folder
