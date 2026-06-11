# Delphi AI mapping — generated outputs

Artifacts in this folder are **reproducible** from Django after Azure SQL + Delphi credentials work.

| Command | Output |
|---------|--------|
| `python manage.py export_delphi_ai_mapping_workbook --org highgate` | `delphi_ai_field_mapping_highgate.xlsx` — full describe (1k+ fields): `extractable` heuristics, draft descriptions, picklist samples. |
| `python manage.py enrich_boompop_mapping_workbook --org highgate` | `BoomPop_coverage_index_highgate.xlsx` — every **distinct** “Delphi Field” label from Hassan’s BoomPop workbook reconciled to **`compound_key`** (presets + Salesforce label index + section aggregates + intentional gaps). |
| `python manage.py export_delphi_booking_preset_workbook --org highgate --booking-id <Id>` | `delphi_booking_preset_truth_*.xlsx` — **`delphi_truth_preset`**: Booking + BookingEvent fields with **examples from live Delphi** (meeting preset for `description_for_ai_mapping`). Use `--search-name` to list matching bookings. |

**Prerequisite:** refresh describe at least once:

`python manage.py extract_delphi_fields --org highgate --describe`

Then re-run both exports. Hassan’s source workbook lives at  
`/.knowledge/reference/beo-mapping/BoomPop_BEO_Mapping_FINAL_CALL_ALIGNED.xlsx`.

Optional context from Ash (PDFs/exports; **not** read by the exporters):  
`/.knowledge/sharepoint/Banquet & Cartering Docs From Ash/BoomPop/`.

What “100% coverage” means here: all **clean** BoomPop Delphi-column labels are classified (matched field, intentional gap, or BEO-section aggregate). Kasun may still refine wording in `description_for_ai_mapping` on the main export.
