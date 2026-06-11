# Conf Serv — client call, Hotel Bardo (2026-05-18)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-18 |
| **Property / pilot** | **Hotel Bardo** |
| **Original filename** | `Conf Serv Automation - Hotel Bardo.vtt` (moved from repo root) |
| **Stored transcript** | `transcript.vtt` |
| **Client segment duration** | ~32 min (WebVTT through ~00:32:01) |
| **Full recording** | ~54 min (includes post-call internal engineering debrief) |
| **Format** | WebVTT (Teams-style cues with speaker tags) |

## Participants

**Client / hotel (Hotel Bardo)**

- **Larissa Szynski** — meeting planner / primary stakeholder on the call  
- **Ash Shaaban** — Highgate (joined mid-call; coordination with Yen / Ileana context)  
- *(Ileana / Eliana declined; Drew did not join)*

**Blue Ocean / delivery**

- Barath R. Bangalore  
- Prabudeva Udayasooriyan  
- Hassan Muhammad  
- Kasun Wimaladarma, Sasindu Sandakalum *(internal segment)*

## Summary — client portion

First **Hotel Bardo** walkthrough of the Conf Serv BEO portal and automation vision. Barath framed the problem: today planners re-type customer PDF/Word/Excel into **Delphi** and chase email back-and-forth. The portal is meant to **pull definite bookings from Delphi**, let conference services **initiate the customer invite**, and give the customer a **portal link** to upload materials or enter event details.

### Product flow discussed

1. **Delphi definite booking** → data pulled into the portal (Delphi connection in place).  
2. **CS-generated kickoff email** → Larissa forwards to the customer with **portal link** (initial messaging only; details captured in portal).  
3. **Customer portal** — upload an existing meeting invite **or** enter event information manually.  
4. **AI extraction** maps customer content into **Delphi BEO sections** (setup, food, AV, beverage, etc.).  
5. **Hotel review / accept** — e.g. special requests (school-bus vs trolley) flagged; hotel accepts, rejects, or negotiates with **message history retained**.  
6. **Draft BEO / draft BEC** — possible when pricing exists in Delphi; staged push back to Delphi discussed.

### Larissa feedback & concerns

- Positive on direction; wants **deeper, property-specific** workflow tuning.  
- **Delphi catalog hygiene** is a major prerequisite: menus, setup options, inactive items — setup list alone appears **~1,500+** rows; many one-off or duplicate labels.  
- Needs a **copy of the Delphi field/setup export** to mark keep / merge / inactivate rows (Barath agreed to send).  
- Wants to **reduce email ping-pong** — billing notes, calculated hours, and steps that can be skipped once she can exercise the portal.  
- **Prior email threads** (not only live events) acceptable as pilot examples — Ash offered additional communications beyond the eight samples already shared.

### Decisions / next steps (client)

- [ ] **Send Larissa** portal link this week for hands-on exploration.  
- [ ] **Send Larissa** spreadsheet of Delphi fields / setup catalog for cleanup review.  
- [ ] **Send workflow question list** — approval paths, auto-accept vs manual review, journey steps.  
- [ ] **Weekly working sessions** starting **next week**; expand attendees on Hotel Bardo side + pull in **Ileana**.  
- [ ] **Divide tasks** across hotel team rather than one person “eating the elephant.”  
- [ ] **Parallel Delphi cleanup** — Larissa marks canonical setup/menu rows; engineering can inactivate or purge the rest once confirmed.

## Internal debrief (~00:32–00:54)

After Larissa left, the team continued on **implementation**:

- **Hassan / Prabudeva** — RM agent uses a **selective Delphi fields table** (not the full field inventory); **section-by-section** extraction (setup first, predefined catalog fields); JSON persisted per job; Hassan to align on backend endpoints / flow prompts.  
- **Kasun** — next: UI polish, **authentication flow**, **production deploy**, create/populate DB tables (data primarily **pulled**, not migrated).  
- **Prabudeva** — migrations ready; fine-tuning before Kasun deploys schema.

## Follow-ups (engineering backlog hints)

- [ ] Property-specific **Delphi catalog cleanup** workflow (export → hotel marks rows → bulk inactivate).  
- [ ] **Field synonym / label index** for extraction (room vs venue, etc.) with drag-and-drop fallback.  
- [ ] **Special-request accept/reject** UX + threaded messaging (school-bus example).  
- [ ] **Draft BEC** output when Delphi pricing is present.  
- [ ] **Portal link + onboarding pack** to Larissa (link, field list, workflow questions).  
- [ ] Schedule **recurring weekly** Hotel Bardo working session with expanded roster.

## How to use this folder

- Open **`transcript.vtt`** for the full recording (client + internal).  
- For a Markdown-only digest in the legacy index, consider adding `meetings/transcripts/client-hotel-bardo-01.md` if the team standardizes client `.md` digests again.

---

*Indexed from workspace-root VTT import, 2026-05-19.*
