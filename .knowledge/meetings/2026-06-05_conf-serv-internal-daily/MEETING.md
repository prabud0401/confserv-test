# Meeting Notes — ConfServ Internal Daily

| Field | Value |
|-------|-------|
| **Date** | 2026-06-05 |
| **Type** | ConfServ Internal Daily Standup |
| **Duration** | ~24 mins |
| **Participants** | Barath R. Bangalore, Prabudeva Udayasooriyan, Kasun Wimaladarma, Sasindu Sandakalum, Hassan Muhammad |
| **VTT Source** | `conf-serv-internal-daily.vtt` |

---

## Key Discussion Points

### 1. Presentation Strategy for Adi's Call (Monday)
* **Problem:** During the Miro board walkthrough, Barath noted that moving the cursor around too much and showing live scroll navigation causes visual clutter and "motion sickness" for viewers. Live screen-sharing of manual actions is too slow and confusing for high-level stakeholders like Adi, who will only focus for a short duration.
* **Solution:** 
  * Do not do a live screen-share walkthrough.
  * Sasindu and Kasun proposed a **single-slide, two-layer journey map** design:
    * **Top Layer:** CS Staff Journey (sync $\rightarrow$ initiate $\rightarrow$ review).
    * **Bottom Layer:** Customer Journey (receive email $\rightarrow$ OTP $\rightarrow$ fill/upload $\rightarrow$ submit).
    * **Interactions:** Connect both flows with vertical arrows. Add interactive screenshot popups in Miro that display when clicking relevant flow elements and disappear when clicked again.
  * **Goal:** Deliver the entire message and journey in 30 seconds to 1 minute without cursor jitter.

### 2. Document Preview & Extraction Performance
* **Hassan's Update:** Successfully implemented the previewing component for Word (.docx) and Excel (.xlsx) files inside the document preview tab. 
* **Blocker:** During local testing of the extraction phase (uploading the file and extracting content), the progress indicator hangs at 25% for more than 5 minutes.
* **Next Steps:** Kasun requested Hassan to push his current local branch immediately so that Prabudeva and the team can inspect the code, debug the extraction process, and identify the root cause of the slow performance/hang.

### 3. Outbound Email Templates Follow-up
* **Status:** The team is waiting for the final templates discussed in the last call.
* **Next Steps:** Prabudeva to follow up with a quick reminder note to verify where Ash/Larissa stand with the template copy.

---

## Decisions
1. **No Live Demo for Monday:** Pivot to a structured, interactive single-slide two-layer Miro journey diagram with embedded toggling screenshots.
2. **Code Push:** Hassan to push his local Excel/Word preview code to allow joint debugging of the extraction blocker.

---

## Action Items

- [ ] **Hassan**: Push the document preview branch to `dev` remote.
- [ ] **Prabudeva**: Review Hassan's branch and debug the 25% extraction loading hang.
- [ ] **Prabudeva & Sasindu**: Design the single-slide two-layer CS vs. Customer Miro journey with interactive screenshot popups for Monday's sync with Adi.
- [ ] **Prabudeva**: Send a follow-up note to Ash/Larissa regarding the pending email templates.
