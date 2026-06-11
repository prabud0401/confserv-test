# Delphi permission errors — for Ileana call

**Captured:** 2026-05-27 · **User:** Prabudeva · **Property:** Hotel Bardo Savannah

---

## Example booking used

| Field | Value |
|-------|--------|
| **Booking** | Seeley + Carmack Wedding |
| **Status** | Definite |
| **Arrival** | 5/14/2026 |
| **Account** | Weddings 2026 |
| **Property** | Hotel Bardo Savannah |
| **Owning user** | Amanda Cable |

---

## Error 1 — Booking message / Guestrooms tab

**Message:**

> You do not have permission to read the field **`nihrm__ModifyExternalSystemIdentifiers__c`** on **`nihrm__Location__c`**

**Where seen:**

- Top of booking page under **Booking Message**
- **Guestrooms** tab content area

**Subtext:** An unexpected error has occurred. Your solution provider has been notified. (nihrm)

---

## Error 2 — Events tab

**Message:**

> You do not have permission to read the field **`nihrm__EnableExportEvent__c`** on **`nihrm__Location__c`**

**Where seen:**

- **Events** tab → **Booking Events** section (table does not load)

**Subtext:** An unexpected error has occurred. Your solution provider has been notified. (nihrm)

---

## What works today

- **Booking Events** app tab — list views (e.g. *Recently Viewed*, 45 items) including Hotel Bardo rows (e.g. *BoomPop for GiddyUp* events)
- Opening **individual booking** record header partially loads; **Events** and **Guestrooms** tabs fail on Location field FLS

---

## Ask Ileana

1. Grant **read** on **`nihrm__Location__c`**:  
   - `nihrm__ModifyExternalSystemIdentifiers__c`  
   - `nihrm__EnableExportEvent__c`  
2. Or assign the **same permission set as CS planners** who can open Events/Guestrooms without error  
3. Confirm this is **Conf Service / booking work** access — **not** Amadeus API integration permissions

---

## Screenshots (local)

Saved under workspace assets (2026-05-27):

- Booking + Events tab error (`EnableExportEvent__c`)
- Booking + Guestrooms tab error (`ModifyExternalSystemIdentifiers__c`)
- Teams invite — Delphi access for Conf Serv · 7:45 PM
- Booking Events list view (partial access)

---

*Reference for [`agenda.md`](agenda.md) · link from [`../2026-05-26_conf-serv-client-hotel-bardo/EMAIL-THREAD.md`](../2026-05-26_conf-serv-client-hotel-bardo/EMAIL-THREAD.md).*
