# Restoring `.knowledge` after data loss

**Update (2026-05):** Authoritative ConfServ program knowledge lives in **`C:\Users\prabu\OneDrive - Blue Ocean Strategic Partners\Prabudeva .Knowledge\.knowledge-BlueoceanSP\projects\.knowledge_confserv`** (commit **`.knowledge-BlueoceanSP`**). The **`backend.highgate_conference_services/.knowledge/`** tree was **removed** from the backend repo after consolidation — recover from **this hub repo** or Git history on **`dev`**, not from a path beside the Django clone.

**Former canonical path (removed):** `backend.highgate_conference_services/.knowledge/`.

## What likely happened

In the cleanup session, the only **intended** removals were:

- Empty or stub folders at the **repo root** (`frontend.highgate_conference_services`, `backend.highgate_conference_services`) and a **prototype snapshot** under `.knowledge/archive/v0-prototype/`.
- **Edits** to a few Markdown files (`README.md`, one session file, root `README.md`).

There was **no step that should delete** `index.html`, `meetings/`, `dashboards/`, the **`sessions/`** tree (including `sessions/README.md` and per-developer folders such as **`sessions/prabudeva/`**), `planning/`, `design/`, or the large `archive/api-discovery/` dump. If those are gone, common causes are:

- A **`rd /s /q` or `Remove-Item -Recurse`** run from the wrong directory (or while paths were locked).
- **OneDrive / cloud sync** conflict or revert.
- **Manual delete** or another tool.
- Working in a **different copy** of the folder than before.

## Recover the files (try in order)

1. **Recycle Bin**  
   Look for `.knowledge`, `index.html`, or whole folders. Restore if present.

2. **Windows Previous Versions**  
   In File Explorer: right‑click `ConfServ` or `.knowledge` → **Properties** → **Previous Versions**. Open a snapshot and copy `.knowledge` back.

3. **OneDrive / SharePoint** (if the tree was synced)  
   Use the cloud recycle bin or version history for the library.

4. **Azure DevOps / Git**  
   If `.knowledge` was ever committed, clone that commit or branch and copy `.knowledge` back. (This workspace root had no `.git` when checked; your real repo may be elsewhere.)

5. **Cursor / VS Code Local History**  
   If a file still exists elsewhere in the project with the same name, **Timeline** in the editor sometimes keeps older revisions. For **already deleted** paths, this only helps if the parent folder still exists and the file was tracked.

6. **Cursor chat / agent transcripts**  
   They do **not** contain full binary copies of large HTML/JSON trees; they are not a full backup.

## Recovery merge (2026-04)

If you used **`C:\confserv`** as a flat dump: run **`scripts/organize-confserv-dump.ps1`**, then **`scripts/merge-recovered-knowledge.ps1 -DeleteJunkFromSource`** to merge into **`.knowledge`** and drop node/git debris. See **`.knowledge/index.html`** for the folder map.

After you restore from backup, you can delete this file or trim it.
