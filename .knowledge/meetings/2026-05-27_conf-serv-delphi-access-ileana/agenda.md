# Delphi access — agenda for Ileana (2026-05-27)

> **When:** Wed **27 May · 7:45–8:15 PM** · Teams · **Delphi access for Conf Serv**  
> **Ask in plain language** — Ileana provisions Salesforce/Delphi permissions, not our portal.

---

## 1. Why we’re on this call (30 sec)

We’re building the **Conference Services portal** for **Hotel Bardo**. The dev team needs to **open bookings and events in Delphi** the same way CS staff do — for walkthroughs with Larissa and to align the portal with real data.

This is **not** the same permission set as the **Amadeus integration** you’re handling separately (Barath confirmed Tue 26 May).

---

## 2. What we need from Ileana

| Need | Detail |
|------|--------|
| **Who** | Prabudeva (+ Kasun / Sasindu as needed) |
| **Where in Delphi** | **Bookings** → open a property booking (e.g. Hotel Bardo Savannah) → **Events** and **Guestrooms** tabs |
| **Property** | **Hotel Bardo Savannah** (pilot) |
| **Outcome** | Can view booking + events **without** field permission errors |

---

## 3. Errors to show Ileana *(screen share)*

When opening booking **“Seeley + Carmack Wedding”** (Definite · Hotel Bardo Savannah):

| Tab / area | Error |
|------------|--------|
| **Booking header / message** | You do not have permission to read **`nihrm__ModifyExternalSystemIdentifiers__c`** on **`nihrm__Location__c`** |
| **Events → Booking Events** | You do not have permission to read **`nihrm__EnableExportEvent__c`** on **`nihrm__Location__c`** |
| **Guestrooms** | Same **`nihrm__ModifyExternalSystemIdentifiers__c`** on **`nihrm__Location__c`** |

Full detail: [`PERMISSION-ERRORS.md`](PERMISSION-ERRORS.md)

**Question for Ileana:** Can these **Location** fields be added to our permission set / profile with **read** access (or whatever CS planners have)?

---

## 4. What we can already do *(optional)*

- **Booking Events** list view loads (e.g. “Recently Viewed” — 45 items, Hotel Bardo rows visible)  
- Problem is **inside the booking record** on Events / Guestrooms tabs

---

## 5. Decisions / next steps (end of call)

| # | Ask |
|---|-----|
| 1 | **Permission set name** Ileana will assign — and **ETA** |
| 2 | Same fix for **Kasun / Sasindu** or Prabudeva only? |
| 3 | Anything else needed beyond these two **Location** fields? |
| 4 | Confirm still **separate** from Amadeus integration permissions |

---

## 6. Notes (during call)

_Free-form → `MEETING.md` after call._

---

*Prepared 2026-05-27 from Delphi screenshots + [EMAIL-THREAD](../2026-05-26_conf-serv-client-hotel-bardo/EMAIL-THREAD.md).*
