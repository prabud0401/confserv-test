# SQL × MongoDB × tables/columns — persistence layout (meeting capture)

**Meeting:** Conf Serv internal, **2026-05-12**  
**Sources:** [`meetings/2026-05-12_conf-serv-internal/README.md`](../../../meetings/2026-05-12_conf-serv-internal/README.md), [`transcript.vtt`](../../../meetings/2026-05-12_conf-serv-internal/transcript.vtt)

This document **lays out** what was said and agreed in principle so engineering can **name tables/columns**, choose **SQL vs Mongo** per payload, and avoid **JSON rewrite churn** without losing **queryability**.

---

## 1. Executive summary

1. **Operational relational data** (events, auth-linked entities, foreign keys, listings) stays in **Azure SQL** (the ConfServ system of record style already used for “generic” concerns).
2. **Document-derived blobs** (extracted JSON from PDFs/contracts, audit chains tied to linked documents, loosely structured outputs) align with **MongoDB** in the **existing Engineering pattern** Prabu described: multi-document types, evolving shapes, audit records in Mongo.
3. **You do not need Mongo only to “store JSON.”** Sasindu outlined a **hybrid row shape** in SQL: one **JSON column** for the full payload plus **additional relational columns** that **project** keys you must filter/join on (customer id, person, job id, etc.), so SQL stays queryable without parsing the whole document for every report.
4. **Frequent field-level back-and-forth** (client ↔ admin) was discussed as updating a **JSON column** that is also what the **frontend** receives; **side columns** can still drive **which fields** surface in grids and filters.
5. **Hassan / RM agent:** finalize **table + column list**, share the **local SQLite** artefact; **Prabu reviews** and **creates the objects in Azure SQL** (migrations run against Azure SQL when ready).  
6. **SQLite “database locked”** is a **local concurrency / connection** issue with the **shared dump** (close extra viewers, single writer); not a target architecture for large JSON at scale.
7. **Dual-database justification:** Kasun noted **Mongo-only** is possible for some apps but **auth and generic relational tables** still imply **SQL somewhere**; Sasindu argued **don’t add a second DB “just” for JSON** if SQL can hold JSON—**but** the call also reaffirmed **Mongo for Engineering’s document + audit flows** where that stack already exists.

---

## 2. Roles and ownership (from the call)

| Responsibility | Owner / action |
|----------------|----------------|
| **RM/RLM agent** Django migrations, local prove-out | Hassan (`feature/rlm-agent-hassan`) runs migrations locally; when tested, migrations target **Azure SQL**. |
| **Table/column definition handoff** | Hassan **documents tables + columns** (saved in local SQLite / file); **shares** with Prabu. |
| **Azure SQL DDL / object creation** | Prabu **reviews** the list and **creates** the structures in **Azure SQL** for team use. |
| **SQLite artefact provider** | Sasindu provided the **local SQLite + DB file** used for ConfServ-shaped data; escalate lock issues with whoever maintains that dump. |
| **Architecture guidance (JSON vs Mongo)** | Sasindu + Kasun + Prabu (see §4). |

---

## 3. Data layout pattern: “relational head + JSON body” (SQL)

Use this when a row must be **identified and joined** in SQL but the **full structured output** is large or nested.

| Layer | Purpose | Examples (illustrative—not final names) |
|-------|---------|----------------------------------------|
| **Primary key / IDs** | Stable row identity | `id`, `job_id`, `event_id` |
| **Foreign keys** | Link to user, event, property, parent job | `user_id`, `event_id`, `parent_submission_id` |
| **Queryable projections** | Columns you filter, sort, index, report on | customer name, email, status code, document type, timestamps |
| **Full payload** | Nested / evolving extraction result | `payload_json` / `extraction_json` (NVARCHAR(MAX) or JSON type per engine) |

**Rule from discussion:** avoid rewriting the **entire** JSON blob on every tiny edit **if** you can **patch** at the app layer or defer consolidation; align with **silent save** and **caching** on the UI. (Exact mechanism—JSON merge vs column split—remains an implementation choice on the ticket.)

---

## 4. MongoDB vs JSON-in-SQL — what the meeting actually said

### 4.1 Kasun’s framing

- Pure JSON could live **inside SQL** technically; the risk is **how you query** it later and operational cost of **storage/query ergonomics**.
- **Mongo vs SQL** for extracted payloads is a **product + query** decision, not just storage.

### 4.2 Prabu’s framing (Engineering / ConfServ context)

- **Mongo already exists** for document extraction and related flows.
- Not **every** project table “moves to Mongo”—**extracted document JSON** and **linked-document audit** examples were called out for Mongo.
- **Azure SQL** holds **authentication** and **primary relational** concerns (“main documents index” phrasing in transcript—treat as authoritative business entities the portal joins on).

### 4.3 Sasindu’s framing

- **MongoDB:** strong for **nested / unstructured** reads; **advantages and disadvantages** vs SQL for **structured reporting**.
- **SQL strategy mirroring document stores:** table with **one JSON column** holding the **full object**, **other columns** duplicated or denormalized for **fast relational query** (person/customer fields, etc.).
- **Back-and-forth UI edits:** “every change goes to JSON”; same JSON can be sent to the frontend; **additional columns** help **surface** specific fields in UI conditions.
- **Maintainability:** if the team **standardizes on MongoDB** for document storage, **prefer one clear story**—**avoid maintaining two databases unnecessarily** **unless** the reason is stronger than “JSON exists.” JSON capability exists in **both**.

### 4.4 Hassan’s practical concern

- Nested extraction paths may require **heavy querying**; Mongo + ODM-style access can feel **easier** for deeply nested reads **if** everything document-shaped lives there.

**Net for ConfServ delivery:** treat **SQL + Mongo** as **allowed** with a **written boundary**: which entity types are **rows in Azure SQL**, which are **documents in Mongo**, and **no silent duplication** without a **sync rule**.

---

## 5. SQLite local workflow (RM agent / Hassan)

| Topic | Detail |
|-------|--------|
| **What it is** | Local **SQLite** file from Sasindu: “all tables and data,” dump-style. |
| **Hassan’s path** | Run **Django migrations** into local DB for RM agent tables; after validation, **push migrations** so **Azure SQL** gets the same tables. |
| **“Database locked”** | Multiple connections / GUI browsers (e.g. DB browser) holding the file; **close** tools, **single writer**. Team also noted distinction between **Azure SQL** connection in some tools vs **SQLite** file. |
| **Not long-term** | Meeting README: SQLite **not** the persistence target for **large JSON blobs** at scale. |

---

## 6. Action checklist (concrete next steps)

1. **Hassan:** Export or document **DDL + column list** for every new RM-agent table; share file + **`feature/rlm-agent-hassan`** PR link when ready.
2. **Prabu:** **Review** names/types/nullability/FKs/indexes against ConfServ **`database/`** and existing Django models—then **apply** equivalent objects to **Azure SQL** (and align Django migrations if the app owns the schema).
3. **Team:** Publish a **one-page boundary doc** (can live as a subsection in `PROJECT_REFERENCE.md` or a ticket): **Mongo collections** vs **SQL tables** for RLM outputs, audits, jobs.
4. **Engineering hygiene:** For any **JSON column** in SQL, list **indexed projection columns** required for dashboards (status, dates, hotel code, booking id).
5. **Frontend alignment:** Prefer **silent save** / incremental updates consistent with whichever store backs the editable JSON (avoid full-document POST on each keystroke if the blob is huge).

---

## 7. Cross-links

| Doc | Why |
|-----|-----|
| [`meetings/2026-05-12_conf-serv-internal/README.md`](../../../meetings/2026-05-12_conf-serv-internal/README.md) | Indexed UI + SQLite + JSON-vs-store notes |
| [`tables-from-hassan-sqlite.md`](tables-from-hassan-sqlite.md) | **Table/column catalogue** — populate from Hassan’s shared SQLite only (same session folder) |

---

## 8. Transcript timecodes (approximate, for audit)

| Approx. time | Theme |
|--------------|--------|
| ~00:02–00:03 | Prabu: share **table + column** list; create in **Azure SQL**; Hassan: share local SQLite file |
| ~00:06–00:07 | Kasun: **SQL vs Mongo** for extracted JSON |
| ~00:07–00:09 | **SQLite locked** troubleshooting; multiple DB viewers |
| ~00:09–00:10 | Prabu/Sasindu: **Mongo for document extraction**; not all tables |
| ~00:10–00:12 | Sasindu: **JSON column + query columns** pattern; SQL can hold unstructured payload with relational head |
| ~00:13–00:14 | Prabu: **back-and-forth field updates**; Sasindu: JSON column holds changes; projection columns for UI |
| ~00:14–00:15 | Sasindu: avoid **two DBs** without a strong reason; JSON is not enough alone |

---

*Session folder created under `sessions/prabudeva/` per team convention.*
