# Knowledge base handbook — Conference Services (ConfServ backend)

**Applies to:** `.knowledge/` in `backend.highgate_conference_services`  
**Audience:** Human developers, reviewers, and **AI coding agents** (Cursor, Copilot, etc.) working in this repository.  
**Status:** Living document — update it when conventions or folder layout change.

---

## 1. Purpose of `.knowledge/`

| Goal | Detail |
|------|--------|
| **Context in Git** | Preserve ConfServ context (BEO/events flows, integrations, decisions, session narratives) **next to** the Django/API code. |
| **Not runtime code** | Nothing under `.knowledge/` is imported by Django at runtime **unless** someone manually runs a helper (e.g. `database/export_knowledge_database_sql.py`). |
| **Single source of truth** | Prefer updating these docs when behavior or schema is discussed, so future work does not rely on chat history or private notes only. |

If a fact is **operationally important** (how sessions are named, where transcripts live), it belongs either here, in `rules/`, or in a session under `.knowledge/`, and **not** only in a ticket or email.

---

## 2. Top-level layout (current + how it grows)

As of the last update of this file, **`.knowledge/`** is organized as:

| Path | Role | When to add or change |
|------|------|------------------------|
| **`rules/`** | **This handbook**, `rules/README.md`, optional AI reference (`ai-coding-principles.md`, **llm-prompt-playbook.md**, etc.). | Add new policy docs to `rules/`; update **`rules/README.md`**. |
| **`database/`** | SQL snapshots (`confserv_create_tables.sql`, `confserv_seed_data.sql`), `export_knowledge_database_sql.py` — see **`database/README.md`**. | After meaningful schema/data snapshot refresh; run export script from backend root as documented. |
| **`meetings/`** | Dated folders (e.g. `YYYY-MM-DD_conf-serv-internal-daily`); **Miro agenda doc** on program board (primary) + short **`agenda.md`** stub with links; **`.vtt`** after; **`MEETING.md`**. Weekday scaffold: **`meetings/new-internal-daily-folder.ps1`** (see **`meetings/README.md`**). **Do not commit large `recording.mp4`** unless team policy allows (prefer external storage). | Per meeting; link new folders from hub **`README.md`** when useful. |
| **`sessions/`** | **Session logs** — end-to-end stories under `sessions/<handle>/<topic>/`. | See §3. |
| **`reference/`** | Specs, inventories, BEO mapping artifacts, action items — see **`reference/README.md`** where present. **`reference/miro-boards.md`** — ConfServ Miro board URLs and items. | When adding durable reference material (avoid secrets). |
| **`diagram-sources/`** | Paste-ready prompts / text for diagrams (technical & non-technical). | When diagrams need a reproducible source file. |
| **`flow/`** | **Mermaid Live**–ready **`.mmd`** diagrams (backend pull → SQL, mirror ERD). See **`flow/README.md`**. | When Delphi sync, mirror tables, or `[confserv]` DDL changes — **update the affected `.mmd` in the same change** when practical. |
| **`sharepoint/`** | Synced or mirrored SharePoint material + helper scripts — **not** a substitute for authoritative SharePoint governance. | When mirroring client/vendor packs locally. |
| **`archive/`** | Older bundles (e.g. recovery trees) kept for history. | Rarely; prefer `sessions/` or `reference/` for active work. |

**Root hub docs** such as **`README.md`**, **`PROJECT_REFERENCE.md`**, **`ONBOARDING.md`**, **`DEMO_AND_ROADMAP.md`** summarize product context; keep them aligned when behavior changes.

**New top-level folders:** Before merging:

1. Add a row to **§2** of this file.  
2. Update **`.knowledge/README.md`** quick index.  
3. If needed, add `README.md` inside the folder.

---

## 3. Session logs under `sessions/` (multi-developer)

### 3.1 Layout (mandatory shape)

- **Not** a loose `.md` file directly under `sessions/` (except short-lived stubs — prefer a folder).  
- Pattern:

  `sessions/<developer-handle>/<YYYY-MM-DD-short-slug>/README.md` or `SESSION.md`

- Each **developer** has a **folder** (handle = Git name, team slug, or agreed alias).  
- Inside: **one folder per session**; primary write-up is **`README.md`** or agreed **`SESSION.md`**.  
- Each developer folder **should** have its own **`README.md`** index where helpful.

See also: [`sessions/README.md`](../sessions/README.md).

### 3.2 When to write a session vs ad-hoc notes

| Use | When |
|-----|------|
| **`sessions/<handle>/...`** | Cross-cutting work: frontend/backend/automation, integrations, Azure, or a long narrative with follow-ups. |
| **`meetings/` + short README** | Raw call transcript + minimal pointers — deeper analysis belongs in **`sessions/`**. |

### 3.3 Linking

- Use **relative** paths between `.knowledge/` files.  
- Verify link depth if folders move.

---

## 4. Security and secrets

| Do | Do not |
|----|--------|
| Reference **file paths** to `.env` or Key Vault in prose. | Paste **passwords, API keys, or connection strings** into `.knowledge/`. |
| Describe how to run export scripts with env vars named only. | Commit **`.env` contents** in any form. |

---

## 5. Database snapshots (`database/`)

Follow **`database/README.md`**. In short:

- **`export_knowledge_database_sql.py`** regenerates **`confserv_create_tables.sql`** and **`confserv_seed_data.sql`** from a connected Azure SQL instance (requires `.env` + firewall access).  
- Treat large SQL as **review-heavy** in PRs.

---

## 6. Conventions (naming and dates)

- **Dates:** `YYYY-MM-DD` (ISO) in folder names.  
- **Slugs:** lowercase, hyphen-separated, short but specific.  
- **Markdown:** one primary title `#` per index `README.md`; prefer relative links.  
- **Cross-repo references:** name repo + branch when needed (`frontend.highgate_conference_services`, `backend.highgate_conference_services`, automation repo).

---

## 7. For AI / coding agents (must follow)

1. **Read** [`rules/README.md`](README.md) and this handbook when work touches `.knowledge/` or “where to document.”  
2. **Do not** invent new top-level `.knowledge/` folders without confirmation — update **this handbook** and **`.knowledge/README.md`** in the same change if one is added.  
3. **Respect** the **`sessions/<handle>/...`** layout for new session logs.  
4. **Do not** put secrets in markdown.  
5. When **moving** knowledge files, **fix relative links** in the same change.  
6. **Client-facing** material (email, chat, PDF, slide, diagram labels, or anything the **client** receives): follow **[`rules/client-facing-communications.md`](client-facing-communications.md)**.  
7. When changing **Delphi mirror sync** or **`[confserv]` mirror / booking-job tables**, update the matching **`.mmd`** files under **[`flow/`](../flow/README.md)** so [Mermaid Live](https://mermaid.live/) diagrams stay accurate.  
8. **Meeting agendas & diagrams:** create on the **ConfServ Miro board** first — **[`rules/meeting-agenda-miro.md`](meeting-agenda-miro.md)** · board registry **[`reference/miro-boards.md`](../reference/miro-boards.md)**.
9. **"Update documents in Miro"** — whenever Prabudeva (or any agent) is asked to *update*, *create*, or *push* a document or diagram to Miro for this project, the target is always the **primary ConfServ board**: `https://miro.com/app/board/uXjVHOd-buI=/` (share link: `https://miro.com/app/board/uXjVHOd-buI=/?share_link_id=935494046822`). Use the Miro MCP tools (`doc_create`, `doc_update`, `diagram_create`) to create or update items. After any create/update, add or refresh the item row in **[`reference/miro-boards.md`](../reference/miro-boards.md)** with the `moveToWidget` URL.

---

## 8. For human developers (checklist on merge)

- [ ] New knowledge has a **clear home** (`sessions/`, `meetings/`, `reference/`, or documented folder).  
- [ ] **`rules/knowledge-handbook.md`** and hub **`README.md`** updated if layout changed.  
- [ ] No secrets in diff.

---

## 9. Related root-level project rules (if present)

Repo root may define **Cursor rules**, **AGENTS.md**, or **CONTRIBUTING**. Those apply to **code**. This handbook applies to **`.knowledge/`** only; resolve conflicts with the team and update this file.

---

## 10. Document history (high level)

| Topic | Where captured |
|-------|----------------|
| Session folder layout (`prabudeva`, etc.) | [`sessions/README.md`](../sessions/README.md), this handbook §3 |
| Product architecture / repos | **`PROJECT_REFERENCE.md`**, **`ONBOARDING.md`** |
| SQL snapshot process | [`database/README.md`](../database/README.md) |
| `rules/` + handbook | This folder |

---

*Keep this file aligned with the tree under `.knowledge/` whenever that tree changes.*
