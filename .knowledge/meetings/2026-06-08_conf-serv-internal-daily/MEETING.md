# Meeting Notes — ConfServ Internal Daily

| Field | Value |
|-------|-------|
| **Date** | 2026-06-08 |
| **Type** | ConfServ Internal Daily Sync / Prep |
| **Attendees** | Sasindu Sandakalum, Prabudeva Udayasooriyan, Barath R. Bangalore (joined at ~04:01) |
| **VTT Source** | [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt) |
| **Duration** | ~24 mins |

---

## Key Discussion Points

### 1. Teams Presentation Controls & Prep
* **Slide Testing:** Sasindu and Prabudeva tested Teams slide controls, confirming that slide navigation changes by one participant do not force-redirect other participants unless the "live sync" or presenting feature is explicitly enabled.
* **VP Focus:** Aligned that Adi Sidhwa (VP) is a busy stakeholder and we must present the value proposition immediately without cursor jitter or navigating complex menus.

### 2. Slide Deck & Diagram Simplification (Miro prep)
* **Dual-Layer Journey Slides:** Reviewed the Miro presentation slides generated via NotebookLM/manually.
  * Barath requested renaming the term **"staff"** to **"hotel team"**, **"CS team"**, or simply **"CS"** across all slides using control-F.
  * Aligned that Slide 3 (dual-layer details summary) is too complex and causes cognitive overload.
  * *Decision:* Start directly with the simplified CS vs. Customer flow slide (Top layer: CS Staff Journey, Bottom layer: Customer Journey connected with vertical arrows) to present the concept in under 1 minute.
* **Miro Board Screenshot Cleanup:** Removed references to "Adi" from slide questions and ensured screenshots are clean.

### 3. Portal Layout & 3-Panel View
* **Highlighting Selected Events:** Barath reviewed the draft screenshots of the 3-panel view (Left: event list, Middle: event details/setup, Right: live document preview/history).
  * *Critique:* The middle section did not clearly show which event was selected. Barath requested adding a distinct highlight state in screenshots to indicate active selection.
  * *Preview Panel:* Aligned that the right-most panel should display the live document preview of whatever document is linked/uploaded for that event.

### 4. Email Capture & Bot Traffic Flow
* **Bot Communication Routing:** Discussed how the bot centralizes emails between CSMs and clients. Barath raised questions about:
  * How to tag email traffic so the system routes it to the correct event/hotel.
  * The necessity of defining the email routing workflow (e.g., CCing a bot email, or using Graph API on a shared CS inbox) before starting backend implementation.

---

## Decisions
1. **Control-F Term Replacement:** Change all instances of "staff" to "CS / CS team / hotel team".
2. **Slide De-clutter:** Skip dual-layer slides that explain theoretical setup; present the direct flow to avoid VP cognitive overload.
3. **Screenshot Updates:** Highlight active selections on the 3-panel view screenshots before presenting them.

---

## Action Items

### New Action Items
- [ ] **Prabudeva**: Add linking arrows back to the Miro journey map slides.
- [ ] **Prabudeva**: Re-take/update portal screenshots to show clear selection highlighting in the middle panel.
- [ ] **Sasindu & Prabudeva**: Run through the updated presentation deck prior to the client sync.

### Carry-over / Follow-ups (from June 5)
- [ ] **Prabudeva**: Review Hassan's pushed branch and debug the 25% extraction loading hang. *(Ongoing)*
- [x] **Prabudeva & Sasindu**: Design the single-slide two-layer Miro journey with popups. *(Complete — prepared for today's client sync)*
- [x] **Prabudeva**: Follow up with Ashika/Larissa on the outbound email templates. *(Complete — Larissa completed template and is sending it over)*
