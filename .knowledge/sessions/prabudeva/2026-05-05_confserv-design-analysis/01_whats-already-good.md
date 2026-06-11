# 01 — What's Already Good

> Strengths in the current Claude design and backend codebase that we **keep and build on**.

---

## A. Design Strengths (Kasun's Claude Prototype)

### 1. Visual system is solid
- **Design tokens** (`tokens.css`) define a complete, coherent system: admin surfaces (charcoal/gray-blue), client luxury layer (gold/cream), semantic status colors, typography scale, spacing, shadows
- Two-surface approach (admin vs client) shares the same engine — reduces maintenance while allowing distinct branding
- DM Sans + Space Mono pairing works well — body vs data/labels distinction is clear

### 2. Component architecture is reusable
- **Shared components** (`badges.jsx`, `icons.jsx`, `brand.jsx`) are well-abstracted
- `StatusBadge`, `LinkBadge`, `SourcePill`, `ConfBadge` cover the full taxonomy
- Shell components (`AdminHeader`, `AdminSidebar`, `PortalHero`, `PortalStepper`) establish layout patterns
- Everything follows consistent naming and prop conventions

### 3. Submission Detail artboard (01) is the strongest screen
- **Field-level review** with FieldRow showing status, modifications, confidence, source — this is exactly what Barath described
- **Right rail** with BEO Preview / Versions / Emails tabs — the split-panel pattern
- **Bottom action bar** with field-level approve/reject + bulk "Approve All" + "Submit to Delphi"
- **Workflow stepper** (Pending → Review → Approved → Signed → Delphi) gives clear lifecycle visibility

### 4. Client portal stepper (artboards 03 + 04) captures the right flow
- **Four-step stepper** (Welcome → Event Details → Review → Submit) matches the spec
- **AI extraction banner** ("7 of 9 fields extracted") — good confidence communication
- **Chip-based multi-selects** for room/catering/beverage/AV — appropriate for Delphi-driven options
- **BEO Preview tab** in the right column during form fill — contextual preview is excellent UX

### 5. Brand differentiation is clear
- Admin: professional, dense, monospace labels — feels like a work tool
- Client: luxury, warm, spacious — feels like a hotel experience
- Both are distinct yet clearly part of the same system

---

## B. Codebase Strengths (Backend)

### 1. Architecture is well-structured
- Clean separation: `api/` (thin routers) → `services/` (business logic) → `models/` (data)
- Django Ninja with Pydantic schemas gives type safety and auto-docs
- Service modules are domain-focused: `event_service`, `submission_service`, `portal_service`, `beo_order_service`

### 2. Core domain models exist and are thoughtful
- `ConfServEvent`, `ConfServSubmission`, `ConfServBEOOrder` — the three main entities are modeled
- Revision tracking exists (field approvals, submission revisions)
- Portal link token system is implemented
- Audit logging model (`ConfServAuditLog`) exists
- Email log model (`ConfServEmailLog`, `ConfServInboundEmail`) exists

### 3. Integrations are real, not stubs
- **Delphi/Salesforce** — full client with contract, booking, menu, BEO options, function rooms
- **Microsoft Graph** — email polling, MSAL auth
- **OpenAI** — extraction from text and files
- **Azure Blob** — document storage
- **Key Vault** — secret management

### 4. Delphi catalog pipeline is ahead of the curve
- `extract_delphi_fields` management command
- Catalog models (orgs, properties, objects, fields, picklists)
- REST API surface for catalog data
- Excel export/import for property teams

### 5. Auth model shares with Engineering portal
- Same user table, same RBAC structure
- MSAL + SimpleJWT gives SSO + API token flow
- Portal access scoping per property is already modeled

### 6. Email ingestion pipeline works
- Graph polling via `poll_emails` command
- Dedupe by message ID
- Auto-match to events by sender email
- AI extraction from email bodies
- Change application from parsed email text

### 7. Test structure is comprehensive
- Organized by `happy_path`, `edge_cases`, `worst_cases`
- Both API-level and service-level tests
- 64+ tests reported passing in session notes

---

## C. Flow & Spec Strengths (from May 1 session)

### 1. Three-bucket model is the right mental model
- Pending → Initiated → Engaged maps exactly to the real CS workflow
- Clear ownership at each stage (system → CS person → customer)
- Assignment-aware ("my vs all") is proven from Sales portal

### 2. "CS controls timing" principle is correct
- Not auto-emailing on contract sign — respects real hotel operations
- CS batch-processes based on their own schedule
- Avoids the "automation surprise" antipattern

### 3. Split-panel pattern is proven
- Already works in Sales and AP portals
- Source docs/emails on one side, structured data on other
- Users already trained on this interaction model

### 4. Transparency/audit requirements are well-defined
- "What was asked vs what was changed vs what was finalized"
- Per-field change log with actor, timestamp, old/new
- Comparison view concept (3-column) is a killer feature for accountability

---

## Summary: What to preserve

| Category | Keep as-is |
|----------|-----------|
| Design tokens | Color system, typography, spacing scale |
| Components | Badges, icons, brand marks, shell structures |
| Submission detail UX | Field-level review with status/confidence/source |
| Client stepper | 4-step wizard with AI extraction |
| Backend architecture | Ninja routers → services → models pattern |
| Domain models | Event, Submission, BEO Order, Audit, Email |
| Integrations | Delphi, Graph, OpenAI, Blob — all stay |
| Auth | MSAL + JWT + shared Engineering RBAC |
| Principles | 3 buckets, CS timing control, split panel, full audit |
