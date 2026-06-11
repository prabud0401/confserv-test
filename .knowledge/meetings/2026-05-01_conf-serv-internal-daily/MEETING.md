# Conf Serv — internal daily (2026-05-01)

| Field | Value |
|--------|--------|
| **Date (folder)** | 2026-05-01 |
| **Original filename** | `Con Serv - Internal - daily (2).vtt` (moved from ConfServ repo root) |
| **Stored transcript** | `conf-serv-internal-daily.vtt` |
| **Approx. duration** | ~15 minutes 23 seconds (last WebVTT cue end) |
| **Format** | WebVTT (Teams cues with speaker tags) |

## Participants (from transcript)

- Barath R. Bangalore  
- Prabudeva Udayasooriyan  

*(Barath asked if Hassan was joining; only Barath and Prabudeva speak on the recording.)*

---

## Analysis — what this call was for

This is a **product-flow briefing**, not a status stand-up. Barath walks Prabudeva through the **end-to-end conference services / BEO lifecycle** the portal must support. Engineering is explicitly **on pause** for backend (Kasun running production), so the immediate output is **documentation + design input**, not more backend commits.

**Tone / intent:** Re-sequence work — **lay out the full flow first**, align with Kasun / Sasindu / Hassan, inject that into **Kasun’s cloud design**, then ask properties the right questions. Barath tells Prabudeva **not to wait** on others to get the prompt ready.

---

## Key decisions and principles

| Topic | What was said |
|-------|----------------|
| **Delphi as system of record** | After cut-off, **Delphi is final truth**. Portal may show “not final” if Delphi changed out-of-band. |
| **Inputs constrained by Delphi** | Meeting requirements map to **categories/options per hotel** pulled via API — mostly **dropdowns**, some **text**. |
| **CS review gate** | Conference services **always reviews** before push; can accept or substitute with **logged rationale** (apples → oranges example). |
| **Audit trail** | **Who, when, which field, old value, new value** for every meaningful change; plus “what was asked vs changed vs finalized” in the portal. |
| **Transparency / UX pattern** | Same pattern as **Sales / AP**: **source (email/attachment) on one side**, **structured extraction/fields on the other**. |
| **Email and artifacts** | **Every** customer email, attachment, and upload visible in the portal for review. |
| **Trigger is not auto-email** | **Not** “contract signed → auto mail to CS.” Signed contracts surface in portal; CS chooses **when** to email the client (internal timing). |
| **Assignment** | CS users see **their** work by default; **another area** to see others’ (for backup). |

---

## Internal portal structure (explicit ask)

Three **buckets / tabs** for conference service:

1. **Signed / pending initiation** — contracts signed; CS has **not** yet sent the portal link (batch of 5 signed today may sit until CS is ready).  
2. **Initiated** — CS has kicked off communication (portal link / email path).  
3. **Customer engaged** — customer is active in the portal (third bucket mirrors much of what the customer sees when CS logs in).

Barath also flags **where this lives**: internal/admin portal — **“key track”** for navigation.

---

## Event vs BEO (open questions for hotel)

- **Multi-event days / multi-day programs** — need clarity on **which events need a BEO** and **how the hotel presents them**.  
- **Agenda ≠ BEO 1:1** — agenda shows all slots (AM/PM setup, etc.); some slots are **informational** (no BEO).  
- **Many-to-one BEO** — Prabudeva notes real cases where **multiple event times** roll into **one BEO**; Barath agrees **hotel team must answer** one-to-one vs many-to-one vs none.  
- **CS tooling (future)** — Prabudeva suggests **drag-and-drop / merge** to group events into BEOs; Barath says **don’t build UI yet** — “we have to reorganize the whole design process”; finish the **written flow** first, then property questions, then design.

---

## Contract signing & e-sign

- Final BEO should be **electronically signed by the customer in the portal** before push.  
- **Reconciliation:** Log that what lands in **Delphi matches** what was in the portal; if something changes in Delphi later, **surface a flag** (“things changed in Delphi / not final in portal”).  
- **Later phase:** Possibly **pull final BEO from Delphi** into portal to show alongside portal history.

---

## Action items (Prabudeva — from transcript)

- [ ] **Produce a written flow** from this recording (team session with Kasun, Sasindu, Hassan).  
- [ ] **Summarize with an assistant** (“chat thing / center”) — Barath’s words — then fold into **one prompt**.  
- [ ] **Feed prompt into Kasun’s cloud design** and iterate on how screens should look.  
- [ ] **Do not wait** on Kasun to start — get the prompt ready first.  
- [ ] **Pause implementation noise** until flow + design questions are settled (“don’t jump into layouts yet”).  

**Deeper task breakdown** is also captured under:

`sessions/prabudeva/2026-05-01_conf-serv-flow-redesign/SESSION.md`

---

## Risks / ambiguities to clarify next

- Exact **cut-off rule** for “portal read-only, Delphi only” (date vs status vs contract milestone).  
- Whether a **fourth bucket** is needed (e.g. closed / pushed / archived).  
- **Property-specific** rules for BEO cardinality (one hotel vs another).  
- How **personal CS email** vs **portal-sent email** ties into the **same audit thread** (product + integration).

---

## How to use this folder

- Open **`conf-serv-internal-daily.vtt`** in a text editor or any **VTT-capable** player.  
- Use **`MEETING.md`** (this file) as the indexed summary; link from sprint notes or design prompts.
