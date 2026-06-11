# Conf Serv — internal daily (2026-05-29)

| Field | Value |
|--------|--------|
| **Date** | 2026-05-29 (Friday) |
| **Status** | **Complete** |
| **Original filename** | `ConfServ Internal (3).vtt` · `ConfServ Internal (4).vtt` (Downloads) |
| **Stored transcript** | [`conf-serv-internal-daily.vtt`](conf-serv-internal-daily.vtt) · [`conf-serv-internal-daily-2.vtt`](conf-serv-internal-daily-2.vtt) |
| **Approx. duration** | ~17 min |
| **Agenda** | [`agenda.md`](agenda.md) |
| **Prior internal** | [`../2026-05-28_conf-serv-internal-daily/agenda.md`](../2026-05-28_conf-serv-internal-daily/agenda.md) |
| **Next client** | [`../2026-06-03_conf-serv-client-hotel-bardo/agenda.md`](../2026-06-03_conf-serv-client-hotel-bardo/agenda.md) — **Tue 11:30** |

## Participants

- Prabudeva Udayasooriyan  
- Kasun Wimaladarma  
- Sasindu Sandakalum  
- Hassan Muhammad  

---

## Summary

Friday standup focused on **workspace source panel** (Excel/Word/PDF display + drag-to-section) and **Prabudeva status** ahead of Tue Larissa call. Catalog work from Thu (**section order, Set, Ext/Int, property catalog admin**) assumed done — “same as yesterday.” **CAT-1** (Excel → inactive in Delphi) is planned. **Ileana** shared new Delphi list views; **Barath filter options** for bookings still to wire up.

---

## 1. Prabudeva — status & near-term

| Topic | Detail |
|-------|--------|
| **Shipped (Thu)** | Property section order, Set field, catalog admin, Ext/Int flags — demo same as 28 May |
| **CAT-1** | Planning **Excel sheet → automation → active/inactive in Delphi** (Larissa Keep/Remove) |
| **Ileana views** | Received new Delphi **Booking Events** list view; **Bookings-tab view** with portal columns still pending |
| **Barath ask** | **Filter options** on bookings list — still to implement |
| **Property catalog** | Section reorder in admin should flow to workspace; one section not showing in demo (follow-up) |
| **Availability** | Available over the **weekend** before Tue client call |

---

## 2. Workspace source panel — Hassan (primary new work)

**Problem:** Uploaded **Excel** shows as plain text in source panel; **PDF** embed works. Need real document preview like the reference **iPlane** screenshot.

**Agreed first step (Hassan):**

1. Display **Excel, Word**, and other uploaded formats in the source panel (not just PDF / TXT).  
2. Use **iframe / online viewer** approach (team discussed Excel Online–style embed).  
3. **Separate component** — should not break existing extraction flow.

**Later (not first step):**

- Drag extracted modules from source into **document sections** (e.g. AV item → AV section).  
- Kasun: **highlight extracted fields** on hover in source doc (PDF/Word/Excel).  
- Sasindu: **swap layout** — source vs extracted panel positions under review.

**PDF:** Sasindu — embedded PDF reader is fine; **remove redundant text** duplicate of PDF content in panel.

---

## 3. UX — labels & Delphi mapping

| Decision / direction | Who |
|----------------------|-----|
| Do **not** expose “Delphi mapping” to users — clients won’t know the term | Kasun |
| Use **“Document sections”** instead | Prabudeva agreed |
| Sasindu: consider **eliminating separate Delphi mapping UI** — show extracted items + source only | Open |

---

## 4. Delphi / bookings

- **Ileana** delivered partial **Booking Events** list view (Prospect/Definite filters).  
- **Bookings tab** list view matching portal `/cs/bookings` columns — **still pending** (email thread).  
- Prabudeva to add **filter options** Barath requested once views are aligned.

---

## Action items

| Owner | Action | When |
|-------|--------|------|
| **Hassan** | Source panel: display **Excel / Word** (iPlane-style); first step before drag-drop | Next |
| **Prabudeva** | Bookings **filter options** (Barath); integrate Ileana views | Before / after Tue |
| **Prabudeva** | **CAT-1** — Excel → Delphi inactive automation (plan/build) | After Larissa sheet |
| **Prabudeva** | Prod QA — Bardo template pull + smoke (section, Set, Ext/Int) | Before Tue |
| **Prabudeva** | Rename/hide **Delphi mapping** → **Document sections** in workspace UX | T5 follow-up |
| **Barath** | Catalog UX sign-off · Larissa Setup Excel chase | Before Tue |
| **Team** | **Tue 2026-06-03 11:30** client session + live BEO | Scheduled |

---

## Still open (unchanged from agenda)

- Larissa **Setup Excel** (~1,800 Setup, col F)  
- **Customer journey** · portal polish (P2)  
- **CAT-1** blocked on Excel file  

---

## Technical reference

- Shipped catalog session: [`../../sessions/prabudeva/2026-05-28-task-beo-sections-catalog-flags/SESSION.md`](../../sessions/prabudeva/2026-05-28-task-beo-sections-catalog-flags/SESSION.md)  
- Task board: [`../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md`](../../sessions/prabudeva/2026-05-19-internal-daily-tasks/README.md)

---

*Indexed from `ConfServ Internal (3).vtt` and `ConfServ Internal (4).vtt`, 2026-05-29. Both recordings cover the same session (source panel iframe, Excel/Word display, Delphi mapping UX, Hassan task delegation). Content of (4) is consistent with the summary above — no new topics or decisions.*
