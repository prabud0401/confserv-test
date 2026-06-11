# ConfServ — Automation Repo Guide

**Repo:** `highgate_conference_services`
**Tech:** Python 3.11 · OpenAI GPT-4o-mini · Azure Data Lake Storage · Azure Key Vault · Azure SQL
**Last updated:** 2026-06-02

This repo has two distinct modules: **RLM** (AI field extraction) and **BEO PDF generation**. Both are invoked via `master.py` with a JSON payload.

---

## Overview

### What is RLM?
`confserv_rlm` is the AI extraction pipeline. When a client uploads a document (PDF or Word), this module:
1. **Classifies** the document type
2. **Splits** it into logical sections
3. **Extracts** relevant field values using OpenAI GPT-4o-mini
4. **Maps** extracted values to Delphi catalog fields using the field mapping table
5. **Outputs** a structured JSON file of extracted fields with confidence scores

### What is BEO generation?
`confserv_beo` takes a structured BEO data payload and:
1. Merges it into a Word (`.docx`) template
2. Optionally converts the result to PDF using Microsoft Word COM (Windows only)
3. Saves the output to disk or uploads it to ADLS

---

## Repository Layout

```
highgate_conference_services/
│
├── master.py                         # Entry point — routes to the correct module/process
├── config.py                         # Paths, OpenAI secret names, Key Vault bootstrap
├── requirements.txt
├── pytest.ini
│
├── flow/
│   ├── confserv_rlm/                 # AI extraction pipeline
│   │   └── rlm_adls_extract.py       # Main process: RlmAdlsExtract
│   └── confserv_beo/                 # BEO PDF generation
│       └── beo_generate.py           # Main process: BeoGenerate
│
├── confserv_rlm/                     # RLM module code
│   ├── pipeline.py                   # Orchestration: classify → split → extract → map
│   ├── catalog_extractor.py          # OpenAI-powered field extractor
│   ├── catalog_prompts.py            # Prompt templates
│   ├── event_matcher.py              # Maps extracted data to events
│   ├── db_catalog_loader.py          # Loads field mappings from Azure SQL
│   ├── db_field_mappings.py          # Field mapping data structures
│   ├── mappings.py                   # Mapping logic
│   ├── excel_workbook_to_mappings.py # Import field mappings from Excel
│   ├── extraction_backend_bridge.md  # How extraction results are sent back to backend API
│   ├── document/                     # Document reader (PDF, Word)
│   ├── process/                      # Process class wrapper
│   ├── agent/                        # Debating-agent helpers (future)
│   └── utils/                        # Utilities
│
├── confserv_beo/                     # BEO PDF generation module
│   ├── template_engine.py            # Word template merge engine
│   ├── transformer.py                # Data transformer for template variables
│   ├── pdf_converter.py              # Word → PDF via COM (Windows)
│   └── field_map.py                  # Field name mapping
│
├── _utils/
│   └── security/
│       ├── azure_key_vault.py        # Key Vault client
│       └── kv_bootstrap.py           # Hydrates OPENAI_API_KEY and storage keys from KV
│
├── resources/
│   └── delphi_field_mappings.json    # Offline field mapping snapshot (used when DB unavailable)
│
├── scripts/
│   └── import_rlm_fields_from_xlsx.py  # Update field mappings from Delphi AI Excel workbook
│
├── output/                           # Extraction results written here (gitignored)
│   ├── <run_id>.json                 # Extraction output
│   └── automation.log
│
├── payload_rlm_from_db.json          # Example payload: RLM using DB field catalog
├── payload_beo_generate.json         # Example payload: BEO PDF generation
└── test_rlm_payload.json             # Local test payload (gitignored — create your own)
```

---

## Module 1 — RLM Extraction Pipeline (`confserv_rlm`)

### How it works

```
Input: document (PDF/Word) + hotel_code
    ↓
1. Document reader — extracts raw text from PDF or Word
    ↓
2. Classifier — determines document type (BEO, event brief, etc.)
    ↓
3. Splitter — divides text into logical sections (food, setup, AV, etc.)
    ↓
4. Field catalog loader — fetches active field mappings from DB
   (or uses resources/delphi_field_mappings.json if DB unavailable)
    ↓
5. Extractor (OpenAI GPT-4o-mini) — for each section, asks the model
   to extract values matching the catalog field definitions
    ↓
6. Event matcher — maps extracted values to specific booking events
    ↓
Output: JSON with extracted fields, confidence scores, event assignments
```

### Field catalog (`dbo.rlm_delphi_field_mapping`)

The field catalog tells the AI what to look for. Each row defines:
- `field_key` — internal identifier
- `delphi_field_name` — the Delphi catalog field this maps to
- `description` — what the field means (used in the extraction prompt)
- `extractable_from_client_documents` — if `1`, included in extraction
- `is_active` — if `1`, used in extraction
- `beo_section` — which BEO section this field belongs to (Food, Beverage, etc.)

### Updating the field catalog from Excel

When the Delphi AI workbook is updated (Lookup sheet):

```bash
python scripts/import_rlm_fields_from_xlsx.py \
  --file path/to/delphi_ai_field_mapping_highgate.xlsx \
  --out resources/delphi_field_mappings.json \
  --extractable-only
```

Then update the DB via the staff portal under **Settings → Delphi Field Mapping**.

### Running extraction locally

```bash
# Set environment variables
set OPENAI_API_KEY=sk-...
set DB_HOST=<azure-sql-host>
set DB_NAME=<db-name>
set DB_USER=<user>
set DB_PASSWORD=<password>

# Run on a local file (create test_rlm_payload.json based on payload_rlm_from_db.json)
python master.py --payload-file test_rlm_payload.json
```

**Minimal `test_rlm_payload.json`:**
```json
{
  "local_file_path": "path/to/my-beo.pdf",
  "hotel_code": "BARDO",
  "output_dir": "output/"
}
```

### Running extraction with ADLS

```bash
set AZURE_STORAGE_ACCOUNT_KEY=<key>
python master.py --payload-file payload_rlm_from_db.json
```

**`payload_rlm_from_db.json` structure:**
```json
{
  "file_path": "Highgate/Confserv/documents/booking-brief.pdf",
  "hotel_code": "BARDO",
  "output_dir": "output/",
  "upload_result_to_adls": false
}
```

### Skipping the database (offline mode)

```json
{
  "local_file_path": "path/to/doc.pdf",
  "field_mappings_path": "resources/delphi_field_mappings.json",
  "skip_database_field_mappings": true
}
```

### Output format

Results written to `output/<run_id>.json`:
```json
{
  "run_id": "abc123",
  "hotel_code": "BARDO",
  "events": [
    {
      "event_name": "Board Dinner",
      "fields": [
        {
          "field_key": "menu_item_beef",
          "extracted_value": "Beef Tenderloin",
          "confidence": 0.92,
          "beo_section": "Food"
        }
      ]
    }
  ]
}
```

### Backend bridge

After extraction, results are sent to the backend API via `extraction_backend_bridge.py`. The backend stores them in `confserv_extraction_result` and presents them to CS staff for review. See `extraction_backend_bridge.md` in the repo for the protocol.

---

## Module 2 — BEO PDF Generation (`confserv_beo`)

### How it works

```
Input: BEO data payload + template name
    ↓
1. Template engine — loads Word (.docx) template from resources/
    ↓
2. Transformer — maps BEO fields to template variable names
    ↓
3. Merge — fills in template variables with event data
    ↓
4. PDF converter (optional) — converts .docx → .pdf via Word COM
    ↓
Output: merged .docx (and optionally .pdf)
```

### Running BEO generation

```bash
python master.py \
  --module flow.confserv_beo.beo_generate \
  --process BeoGenerate \
  --payload-file payload_beo_generate.json
```

**Payload structure:**
```json
{
  "template_name": "beo_template_bardo.docx",
  "hotel_code": "BARDO",
  "booking_name": "Acme Corporation Annual Summit",
  "events": [...],
  "output_dir": "output/",
  "convert_to_pdf": false
}
```

> **PDF conversion:** Requires Microsoft Word installed on Windows (`pywin32` package). Set `"convert_to_pdf": true` in the payload. Not available in Docker/Linux environments.

---

## Secrets and Key Vault

This repo uses **no `.env` file**. Secrets are injected via environment variables or pulled from Azure Key Vault.

### Key Vault bootstrap

`_utils/security/kv_bootstrap.py` is called at startup. It:
1. Checks if `OPENAI_API_KEY` is set — if not, tries Key Vault secret names in `OPENAI_API_KEY_SECRET_NAMES`
2. Checks if `AZURE_STORAGE_ACCOUNT_KEY` is set — if not, tries `KV_STORAGE_ACCOUNT_KEY_SECRET`

### Disabling Key Vault (fully offline)

```bash
set RL_SKIP_KEYVAULT=1
set OPENAI_API_KEY=sk-...
python master.py --payload-file test_rlm_payload.json
```

### Using Azure CLI for Key Vault in dev

```bash
az login
set KEY_VAULT_URL=https://kv-confserv-dev.vault.azure.net/
set ENVIRONMENT=development
python master.py --payload-file payload_rlm_from_db.json
```

---

## CI/CD (`azure-pipelines.yml`)

The pipeline installs dependencies and runs tests:

```bash
pip install -r requirements.txt
pytest
```

Tests live in `confserv_rlm/tests/` and `confserv_beo/tests/`.

---

## Related docs

- [Dev Setup Guide](./dev-setup-guide.md) — local setup including automation repo
- [Env Vars Reference](./env-vars-reference.md) — all env vars for this repo
- [Database ERD](Miro board) — `dbo.rlm_delphi_field_mapping` schema
