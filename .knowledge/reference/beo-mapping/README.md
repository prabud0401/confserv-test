# BEO ↔ Delphi ↔ client-input mapping spreadsheets

Purpose: pilot and property-specific crosswalk workbooks (hotel team + Hassan format), **not** auto-generated code artifacts.

## Boom Pop pilot (2026 internal daily)

Canonical name from Hassan / call alignment:

- **`BoomPop_BEO_Mapping_FINAL_CALL_ALIGNED.xlsx`** — Delphi fields, inputs from customer files, and BEO output columns aligned for discussion and RM extraction tuning.

Put a working copy **here** (or keep only on SharePoint and document the link elsewhere). **`*.xlsx` under `.knowledge/reference/` is ignored by git** so large binaries are not pushed by mistake.

## Workbook structure (local copy)

File is present at:

`backend.highgate_conference_services/.knowledge/reference/beo-mapping/BoomPop_BEO_Mapping_FINAL_CALL_ALIGNED.xlsx`

- **`📋 Overview`** — Pilot title (“BoomPop for GiddyUp … three-way mapping”, Hotel Bardo Savannah, Oct 1–4, 2024).
- **Per-BEO-event sheets** (e.g. `2632 Pre-Con Oct1`, `2514 Meeting Day Oct2`, …) — each uses the same headers on **row 2**:
  1. **Delphi Field (keep this column Delphi-only)** — human-facing Delphi wording (may **not** be raw `sObject.field` API keys; reconcile to **`compound_key`** during enrichment).
  2. **Customer Input (from customer files)** — what showed up in the customer XLSX/agenda side.
  3. **BEO Output (from final BEO PDF)** — rendered BEO wording.

Joining remains: map column (1) to ConfServ **`attribute_api_name`** / **`compound_key`** where possible (or add an intermediate normalized key column), then pull **`description_for_ai_mapping`** and **`extractable_*`** from the generated catalog export.

## Automated BoomPop coverage workbook

After refreshing describe and exporting the catalog, run:

```text
python manage.py enrich_boompop_mapping_workbook --org highgate
```

This writes `BoomPop_coverage_index_highgate.xlsx` next to the main export (see `delphi_ai_mapping_output/README.md`) with one row per **distinct** Delphi-column label.

## Backend-generated catalog (full schema)

Export from ConfServ describe metadata:

```text
python manage.py export_delphi_ai_mapping_workbook --org highgate
```

Default artifact: `.knowledge/sessions/prabudeva/delphi_ai_mapping_output/delphi_ai_field_mapping_highgate.xlsx`

Recommended join strategy:

1. In Hassan’s sheet, locate the column that identifies the Salesforce field (often **field API name** or **endpoint + attribute** split).
2. Match to generated **`compound_key`** (`sObject.Attribute__c`) or to **`endpoint_name`** + **`attribute_api_name`**.
3. Carry over **`extractable_from_client_documents`**, **`description_for_ai_mapping`**, and Sasindu’s review columns onto Hassan’s workbook **or** VLOOKUP the reverse into the generated workbook—pick one master sheet after Kasun confirms.
