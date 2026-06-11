# Audit — BEO sections, Set field, property catalog config

**Date:** 2026-05-28  
**Branch:** `feature/2026-05-28-task-beo-sections-catalog-flags`

## Bardo section inventory (canonical keys → seed sort_order)

| Typical Delphi display name | `section_key` (canonical) | Seed `sort_order` |
|----------------------------|---------------------------|-------------------|
| Food / Menu | `food`, `menu` | 10 |
| Beverage | `beverage` | 20 |
| Setup | `setup` | 30 |
| Audio Visual / AUDIOVISUAL | `audiovisual`, `av` | 40 |
| Additional / Notes | `additional`, `notes` | 50 |
| Billing | `billing` | 100 |
| Function Room Rental | `functionroomrental` | 105 |
| Events | `events` | 110 |
| Other (unmatched items) | `other` | 999 |

Matching uses `canonicalSectionCompareKey` (same as FE `propertySectionCatalog.ts`).

## Set field

| Check | Finding |
|-------|---------|
| BE mirror | `nihrm__Set__c` → `event_set` in `mirrored_field.py` |
| API | `BookingEventRowOut.event_set` in select |
| UI placement | **Fixed** — `EVENT_DETAIL_CS_HEADER_KEYS` + fallbacks |
| Table catalog | **Fixed** — `default_visible=1` in `apply_confserv_table_view_ddl` |
| Empty value | Valid — UI shows **—**; re-pull booking if Delphi populated |

## Property id availability matrix

| Surface | Property id source | Status |
|---------|-------------------|--------|
| Staff event workspace | `EventDetailLineItemsPanel` ← booking/event `mirror_property_id` | OK |
| Client portal | `BookingEventsWorkspaceView` / portal session | OK (verify per token in QA) |
| Extraction review | Job/booking property | OK |
| Property catalog admin | `propertyId` prop | OK |
| BEO print | Pass property from event context | Wire in implementation |

## Shipped (2026-05-28)

- FE `459f50a` · BE `5e8d27f` on **main**
- DDL dev + prod via `run_manage.py --target dev|prod`
- Portal config tables + catalog admin reorder + Ext/Int flags

## Pre-demo QA

- Pull templates for Bardo property
- Verify section order + Set on prod event
- Barath sign-off on catalog UX (6/3 call)
