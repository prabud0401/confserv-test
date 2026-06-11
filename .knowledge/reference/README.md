# `.knowledge/reference` layout

Put **business / design reference** here—not application code.

| Path | Contents |
|------|----------|
| **`beo-samples/`** | Example BEO PDFs and Excel exports (hotel/BoomPop-style samples). **Do not paste secrets.** Large binaries stay local (`gitignore`; see `.gitignore` under `backend/` root). Move any stray **`BEO … .pdf`** or vendor XLSX from the repo root into this folder—not next to `manage.py`. |
| **`beo-samples/imported`** (optional) | You can create subfolders by client or hotel if helpful. Same ignore rules apply. |
| **`action-items/`** | Lightweight markdown notes tied to backlog. |
| **`miro-boards.md`** | ConfServ Miro board URL(s), agenda docs, and diagrams — **[`miro-boards.md`](miro-boards.md)** |
| **`conf_serv_schema_current.sql`** | Optional SQLite / model snapshot for comparison (prefer regenerating vs hand-editing). |
| **`sharepoint/`** | Tree synced or copied from SharePoint (meetings catering docs)—keep structure if present. |

**Database DDL** mirrors live under **`.knowledge/database/`**, not here.
