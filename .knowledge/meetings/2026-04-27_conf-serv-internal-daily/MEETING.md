# Conf Serv — internal daily (2026-04-27)

| Field | Value |
|--------|--------|
| **Date (folder)** | 2026-04-27 |
| **Original filename** | `Con Serv - Internal - daily (2).vtt` (moved from repo root) |
| **Stored transcript** | `conf-serv-internal-daily.vtt` |
| **Format** | WebVTT (Teams cues with speaker tags) |

## Participants (from transcript)

- Barath R. Bangalore  
- Hassan Muhammad  
- Prabudeva Udayasooriyan  
- Kasun Wimaladarma (toward end)

## Summary — Delphi / BEO Excel (share with Barath)

Barath asks for clarity on **which questions** exist in each BEO-area **section**, and **which choices** come from **Delphi** (not arbitrary free-form), aligned with Delphi’s event flow (**event time**, **function room**, **setup**, **GTD**, etc.).

Concrete asks from the call:

- **Excel export:** Pull Delphi options into an **Excel** file (sections/tabs preferred) so reviewers are not navigating raw DB/UI.  
  - **Per-section workbook:** Built from `ConfServDelphiPropertyOption` — tabs **Setup**, **Menu**, **Beverage**, **AV Equipment**, **Function Rooms**, plus **Summary**.  
    - Generate with: `python manage.py export_delphi_barath_pack` (Hotel Bardo / name match). Outputs are written beside this README (see filenames below).
- **Full Salesforce field catalog (optional companion):** “All Delphi fields” at metadata level (describe-export) — `extract_delphi_fields --excel-only` or the second file from `export_delphi_barath_pack --with-field-catalog`.

**Design takeaway:** For each section, define **questions** → **answer options** sourced from Delphi; Hassan can map UI placeholders while Delphi data is the source of truth.

## Deliverables folder

After a successful DB export, expect:

| File | Purpose |
|------|---------|
| `Delphi_BEO_PropertyOptions_Hotel_Bardo_Savannah.xlsx` | Tab per BEO category + Summary (Hotel Bardo real options) |
| `Delphi_BEO_PropertyOptions_M_Social_Hotel_New_York_Times_Square.xlsx` | Same layout, second sample property (for comparison) |
| `Delphi_FieldCatalog_highgate.xlsx` | (optional) Salesforce object/field catalog for Highgate org |

**Function rooms tab:** Master function-room rows come from `nihrm__FunctionRoom__c`. The extractor must query by **`nihrm__Location__c = <Location Id>`** (same Id as `get_locations` / menu items). Earlier exports only used Property / `Hotel_Code__c` paths, so the Function Rooms sheet could stay empty even when Delphi showed rooms — fixed in `DelphiClient.get_all_property_options` (April 2026). Re-run `extract_delphi_fields --property-id …` then `export_delphi_barath_pack`.

**Note:** Excel outputs are **not tracked in Git** (see repo `.gitignore`); regenerate locally after syncing Delphi data. Requires Azure SQL (or configured `DB_*`) with Delphi rows synced.

