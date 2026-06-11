# Task — Source Panel: Excel / Word Document Preview

**Assigned to:** Hassan Muhammad  
**Assigned by:** Prabudeva Udayasooriyan  
**Date:** 2026-06-02  
**Origin:** [2026-05-29 internal daily standup](../../../meetings/2026-05-29_conf-serv-internal-daily/MEETING.md) — Sasindu directed this to Hassan  
**Repos:** `frontend.highgate_conference_services`  
**Branch:** `dev`

---

## Background

The extraction upload flow lets clients upload a **BEO, PDF, or spreadsheet**, then runs AI extraction to pull items. After extraction, a **3-panel review UI** is shown:

1. **Source panel** (left) — shows the uploaded document  
2. **Mapping panel** (centre) — Delphi / document sections as drop zones  
3. **Items panel** (right) — extracted line items to approve/reject

### Current state of the Source Panel

The source panel already handles **PDF** uploads — it fetches the file as a blob and renders it in an `<iframe>`, with a **Text / PDF tab toggle**. Here is the exact current implementation:

**File:** `src/pages/client/extraction/ExtractionSourcePanel.tsx`

**How the PDF blob fetch works (lines ~65–95):**
```tsx
useEffect(() => {
  if (activeTab !== 'pdf' || !showPdfTab || !sourceFileUrl) { ... return; }

  fetch(sourceFileUrl)          // GET /api/booking-events/portal/{token}/extract/{jobId}/source-file
    .then(res => res.blob())
    .then(blob => {
      objectUrl = URL.createObjectURL(blob);
      setPdfBlobUrl(objectUrl);
    })
    ...
}, [activeTab, showPdfTab, sourceFileUrl]);
```

The `sourceFileUrl` is built as:
```ts
`/api/booking-events/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/source-file`
```

The PDF tab is only shown when `originalFileName` ends with `.pdf`. Everything else (Excel, Word, CSV) currently falls through to **plain text rendering** — the document text extracted server-side, split by newlines, displayed as draggable lines.

---

## The Problem (from 29 May standup)

Excel files show as **plain text** in the source panel — raw extracted content, not a real document view. The team demoed a reference screenshot ("iPlane style") showing a proper spreadsheet preview. Sasindu noted the PDF embed already works; the gap is **Excel and Word**.

> **Sasindu (29 May):** PDF embedded reader is fine. Remove the redundant text duplicate of PDF content. For Excel/Word — use an iframe / online viewer approach. Keep it as a separate component so it doesn't break the existing extraction flow.

---

## Your Task

### Step 1 (first — do this before drag-drop work)

Add **real document preview** for Excel (`.xlsx`, `.xls`) and Word (`.docx`) files in the source panel, alongside the existing PDF iframe.

**Suggested approach — Microsoft Office Online viewer:**
```
https://view.officeapps.live.com/op/embed.aspx?src=<encoded-file-url>
```
- Requires a **publicly accessible URL** for the file. Check if the backend `/source-file` endpoint can return a short-lived public URL or signed URL, or if the file needs to be temporarily exposed.
- Alternative: use **Google Docs viewer** (`https://docs.google.com/viewer?url=...&embedded=true`) which also supports XLSX/DOCX.

**Or — local render:**
- For XLSX: `SheetJS` (already available in the repo as a dependency) can parse the file client-side and render a simple HTML table.
- For DOCX: `mammoth.js` (also available) can convert to HTML for display.

### What the tab logic should look like after your change

| File type | Tab shown | Render method |
|-----------|-----------|---------------|
| `.pdf` | PDF tab | Blob → `<iframe>` (existing — keep as-is) |
| `.xlsx` / `.xls` | Excel tab | SheetJS or Office Online viewer |
| `.docx` | Word tab | mammoth.js or Office Online viewer |
| Everything else | (no tab) | Plain text lines (existing fallback) |

### Step 2 (later — not blocking Step 1)

- Drag extracted items from source doc into document sections.
- Highlight extracted fields in source doc on hover (Kasun's ask).
- Swap layout — source vs extracted panel positions (Sasindu, still under review).

---

## Key files to read first

| File | Why |
|------|-----|
| `src/pages/client/extraction/ExtractionSourcePanel.tsx` | The component you're modifying — full PDF blob logic is here |
| `src/pages/client/extraction/ExtractionThreePanelView.tsx` | Parent — passes `sourceFileUrl`, `originalFileName`, `sourceDocumentText` down |
| `src/pages/client/extraction/ExtractionItemsPanel.tsx` | Right panel — don't break its section drop zones |
| `src/pages/client/extraction/ExtractionResultRow.tsx` | Individual item rows — read-only for this task |

---

## Props passed to ExtractionSourcePanel

```ts
type Props = {
  sourceText: string;           // plain text fallback (always available)
  highlightSnippet: string | null;
  sourceFileUrl?: string | null; // /api/.../source-file — use this for the blob fetch
  originalFileName?: string | null; // e.g. "event-agenda.xlsx" — use to decide which tab to show
};
```

---

## Notes

- Keep the **text tab / draggable lines** working — it's used for drag-to-section (source-line DnD) even when a preview tab exists.
- The PDF approach fetches as a **blob** (not direct iframe src) because the API returns `X-Frame-Options: DENY` on direct src — do the same pattern for any viewer approach using the raw file endpoint.
- The **"Delphi mapping"** label in the centre panel will be renamed to **"Document sections"** separately — not your task.
- Branch off `dev`, not `main`.

---

## Reference

- 29 May meeting notes: [`meetings/2026-05-29_conf-serv-internal-daily/MEETING.md`](../../../meetings/2026-05-29_conf-serv-internal-daily/MEETING.md)
- Prior extraction session (Prabudeva): [`sessions/prabudeva/2026-05-25-t5-extraction-source-dnd-shipped/SESSION.md`](../../prabudeva/2026-05-25-t5-extraction-source-dnd-shipped/SESSION.md)
