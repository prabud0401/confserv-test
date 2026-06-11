# Internal notes — ConfServ segment (2026-06-01)

**Transcript:** [transcript.vtt](transcript.vtt) · **Segment:** `00:05:56` – `00:16:38`  
**Participants:** Barath, Prabudeva, Ashika, Shazny (released early)

---

## Executive summary

ConfServ portion of **combined** 2026-06-01 internal. **Shipped:** per-property section alignment, access management, active/inactive section flags, internal/external management, Excel → activate/inactivate automation (Larissa sheet), **set order** column visibility fix, Delphi **assigned person** pull on new booking, approve/reject in portal. **In progress / demo:** arrival-date **filter** (released, not live yet), column order (arrival, departure, booking name first), **sort by nearest arrival** (Barath directive — not created/updated date). **Ileana:** new Delphi preview — booking **event** section now accessible. **Hotel Bardo** catalog sections from Delphi file — reorder/disable per property. **Ashika** to join ConfServ after month-end; add to client calls / review recording this week.

---

## Shipped / done

| Item | Detail |
|------|--------|
| Section alignment per property | Access management + active/inactive per section |
| Internal / external management | Per property — which sections apply |
| Excel automation | When Larissa fills sheet → auto activate/inactivate sections per selections |
| Set order column | Was hidden last week — **fixed** |
| Assigned person from Delphi | On new booking pull — initiate/assign in portal; approve/reject workflow |
| Ileana Delphi access | Event section for bookings now visible (was blocked) |

---

## Demo / in flight (not live yet)

| Item | Detail |
|------|--------|
| Arrival date filter | Added in release — **not live** on prod at time of call |
| Column order | Barath: **arrival → departure → booking name** first (Delphi headers); move date left |
| Default view | Demo on **single property** — not 10-property grid |
| Sort order | Was **newest created/updated** — Barath: sort by **nearest upcoming arrival** (what CS works on next) |
| Created/book dates | Can hide — not primary columns |
| User column arrangement | Saved per user preference |
| Hotel Bardo catalog | Sections from Delphi file — disable/reorder per property; FE announcement pending, BE complete |

---

## Barath decisions

| # | Decision |
|---|----------|
| 1 | List sort = **upcoming arrival** (nearest first), not record created date |
| 2 | First columns = **arrival, departure, booking name** |
| 3 | Optimize for **one property** view (not multi-property) |
| 4 | Hide non-essential created-date columns from default view |
| 5 | **Ashika** — after month-end, support ConfServ; Prabudeva add her to calls; review recording this week for journey |

---

## Action items

| Owner | Action |
|-------|--------|
| Prabudeva | Deploy arrival filter + column order + **arrival-based sort** |
| Prabudeva | Merge Bardo catalog FE; complete section reorder UX for CS users |
| Prabudeva | Explore Ileana’s new Delphi views for cross-check workflow |
| Prabudeva | Add Ashika to ConfServ client series |
| Ashika | After month-end — support ConfServ; review recording |

---

## Engineering segment (same call)

`00:00:34` – `00:05:55` — [Engineering notes](../../.knowledge_engineering/meetings/2026-06-01_internal_weekly-sync/notes.md)
