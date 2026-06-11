# Event Portal — Swimlane stickies (paste reference)

**Board:** Hotel Bardo / ConfServ pilot  
**Date:** 2026-06-04  
**SRS:** `SRS_Hotel_Bardo_Event_Portal.md`

## Legend

- **[BUILT]** — in production today
- **[PARTIAL]** — UI exists, backend missing
- **[NOT BUILT]** — specced in SRS, not implemented

## Lanes

| Lane | Color |
|------|-------|
| Customer | Blue |
| Email System | Orange |
| Portal UI | Green |
| Delphi Backend | Purple |
| Highgate Staff | Red |

## Happy path (1–23)

| Step | Lane | Title | Status |
|------|------|-------|--------|
| 1 | Delphi | Booking confirmed (7+ days) | BUILT |
| 2 | Staff | Initiate trigger (manual) | BUILT |
| 3 | Email | Compose initiate email | BUILT |
| 4 | Email | Send — link at top | BUILT |
| 5 | Customer | Receives email | BUILT |
| 6 | Customer | Clicks portal link | BUILT |
| 7 | Portal | Landing + OTP optional | BUILT |
| 8 | Portal | Cutoff date banners | NOT BUILT |
| 9 | Customer | Confirms booking | BUILT |
| 10 | Portal | Event schedule panel | NOT BUILT |
| 11 | Customer | Reviews schedule | NOT BUILT |
| 12 | Portal | Event workspace (tabs) | BUILT |
| 13 | Customer | Fills event items | BUILT |
| 14 | Customer | Upload agenda (optional) | BUILT |
| 15 | Portal | AI extraction | BUILT |
| 16 | Portal | 3-panel review | BUILT |
| 17 | Portal | Apply extraction | BUILT |
| 18 | Customer | Submit | NOT BUILT |
| 19 | Portal | Confirmation | NOT BUILT |
| 20 | Staff/Email | Staff notification | NOT BUILT |
| 21 | Staff | Review submission | PARTIAL |
| 22 | Staff | Approve | NOT BUILT |
| 23 | Delphi | Write-back + confirm | NOT BUILT |

## Branches

- **B1** Multi-event — tabs, one submit [BUILT selector / NOT BUILT submit]
- **B2** Multi-property — one token per booking [NOT BUILT list]
- **B3** Missed cutoff — warn then block [NOT BUILT]
- **B4** Request changes — resubmit loop [NOT BUILT]
- **B5** Write-back partial — retry [NOT BUILT]
- **B6** Sync must not delete customer items EC-18 [NOT BUILT]

## Decisions (diamonds)

| ID | Question |
|----|----------|
| D1 | Arrival < 7 days? → no portal |
| D2 | OTP required? |
| D3 | Upload document? |
| D4 | Past event cutoff? → warn |
| D5 | Past final guarantee? → block |
| D6 | Multi-event tabs |
| D7 | Approve vs request changes |
| D8 | Write-back OK vs partial |
| D9 | Re-initiate same token? |
| D10 | Send reminder? |
| D11 | show_external catalog filter |

## Gate (orange callout)

**Nothing writes to Delphi until CS staff approves submission.**
