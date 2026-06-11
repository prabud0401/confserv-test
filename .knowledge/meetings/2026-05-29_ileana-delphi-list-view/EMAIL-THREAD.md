# Email thread — Delphi list view (Ileana Gaskill)

**Topic:** List view in Delphi matching ConfServ portal **`/cs/bookings`** columns  
**Related:** [2026-05-27_conf-serv-delphi-access-ileana](../2026-05-27_conf-serv-delphi-access-ileana/) · [T1 admin booking list](../../sessions/prabudeva/2026-05-19-task-01-admin-booking-list/README.md)

---

## Original ask (team → Ileana)

- **Prospect + Definite** bookings with events visible in Delphi  
- Columns aligned with portal bookings table (~19 columns)  
- Draft email on Miro: [Draft email — Delphi list view](https://miro.com/app/board/uXjVHOd-buI=/?moveToWidget=3458764673441401419) (2026-05-27)

**Requested columns (portal `/cs/bookings`):**

| # | Column |
|---|--------|
| 5 | Status reason |
| 6 | Revenue type |
| 7 | NISC acct |
| 8 | Billing method |
| 9 | Tax exempt |
| 13 | Room nights |
| 14 | Revenue *(later withdrawn — see below)* |
| 15 | Max attend. (covers) |
| 16 | Events |
| 17 | Contact |
| 18 | Contact email |
| 20 | Svc manager |

---

## 2026-05-29 — Prabudeva → Ileana (Revenue column)

> For Revenue, we don’t need a separate revenue amount column for this view. Revenue type is enough. Please skip it. Thank you.

---

## 2026-05-29 — Ileana → team (reply)

**Summary:** Fields differ by Salesforce tab. She built a list view under **Booking Events** using only fields available there. Most portal columns are **not on the event level**.

| Column | On **Booking Events**? |
|--------|-------------------------|
| Status reason | Yes |
| Revenue type | **No** |
| NISC acct | **No** |
| Billing method | **No** |
| Tax exempt | **No** |
| Room nights | **No** |
| Revenue (amount) | **No** (team already skipping) |
| Max attend. (covers) | Yes |
| Events | N/A — “everything under booking events is an event” |
| Contact | **No** |
| Contact email | **No** |
| Svc manager | **No** |

**Ileana’s question:** Should she create this under **Bookings** instead?

**Action:** She attached / referenced the **Booking Events** list view she already created.

**Screenshot (Booking Events view delivered):** “Highgate Automation All Events” — columns visible: Booking, Property, Account, Event Status (e.g. Prospect), Name, Start Date, End Date. Does **not** include revenue type, NISC, billing, room nights, contacts, svc manager (booking-level only).

---

## Decision (team)

| View | Purpose |
|------|---------|
| **Bookings** tab | **Primary** — match portal `/cs/bookings` (booking-level columns) |
| **Booking Events** tab | Optional / secondary — event-level CS work only; partial columns OK |

**Reply to Ileana (draft):**

> Hi Ileana,
>
> Thank you for checking and for the Booking Events list view.
>
> Yes — please create the list view under **Bookings** (Prospect and Definite). Use **only the columns that are available** at the booking level — no need to add fields that aren’t on that tab.
>
> The Booking Events view you created is fine to keep as-is.
>
> Thank you,  
> Prabudeva

*(Revenue amount column already declined in prior email — do not repeat.)*

---

## Status

| Item | Status |
|------|--------|
| Booking Events list view | Ileana created (partial columns) |
| Bookings list view (portal parity) | **Pending** — awaiting Ileana |
| Revenue amount column | **Cancelled** — revenue type only |
