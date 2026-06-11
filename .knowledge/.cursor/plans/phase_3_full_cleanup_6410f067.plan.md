---
name: Phase 3 Full Cleanup
overview: "Complete end-to-end plan covering 12 fixes across frontend and backend: extraction UI layout rework, PDF source viewer, approval flow, BEO download, table column config, plus the original 5 admin cleanup items. Organized by dependency order with exact file paths, line numbers, and before/after code."
todos:
  - id: fix1-default-tab
    content: "Fix 1: Change DEFAULT_BOOKING_BUCKET to definite, reorder tab array"
    status: completed
  - id: fix2-duplicate-other
    content: "Fix 2: Merge duplicate Other sections in EventDetailLineItemsPanel + propertySectionCatalog"
    status: completed
  - id: fix3-context-panel
    content: "Fix 3: Auto-open source tab in workspace context panel"
    status: completed
  - id: fix4-staff-modal
    content: "Fix 4: Add staffMode to LandingWelcomeModal, hide hotel branding for staff"
    status: completed
  - id: fix5-dead-upload
    content: "Fix 5: Remove comingSoon, wire table views to LandingWelcomeModal, delete dead files"
    status: completed
  - id: fix6-layout-reorder
    content: "Fix 6: Reorder extraction 3-panel (Source 45% | Mapping 15% | Items 40%)"
    status: completed
  - id: fix7a-backend-pdf
    content: "Fix 7a: Backend endpoint to serve uploaded PDF from ADLS"
    status: completed
  - id: fix7b-frontend-pdf
    content: "Fix 7b: Frontend PDF tab toggle in ExtractionSourcePanel"
    status: completed
  - id: fix8-catalog-sections
    content: "Fix 8: Mapping panel sections from property catalog instead of extraction results"
    status: completed
  - id: fix9-approve-all
    content: "Fix 9: Add Approve All global + per-section approve buttons"
    status: completed
  - id: fix11-beo-download
    content: "Fix 11: BEO PDF download button using html2pdf.js"
    status: completed
  - id: fix12-table-columns
    content: "Fix 12: Table column config fallback + run seed command"
    status: completed
isProject: false
---

# Phase 3 Full Cleanup -- End-to-End Implementation Plan

**Frontend repo:** `D:/BlueOcean main/ConfServ/frontend.highgate_conference_services`
**Backend repo:** `D:/BlueOcean main/ConfServ/backend.highgate_conference_services`

---

## GROUP A: Quick Admin Fixes (frontend-only, no dependencies)

### Fix 1: T1 -- Default bookings tab to Definite

**File:** `src/features/bookings/filters/csBookingsFilterConstants.ts`

- **Line 10:** Change `DEFAULT_BOOKING_BUCKET` from `'prospect'` to `'definite'`
- **Lines 4-8:** Reorder `CS_BOOKING_BUCKET_OPTIONS` array so `definite` is first, `prospect` second, `archive` third

No other files change. `CsBookingsTable.tsx` reads the constant via import.

---

### Fix 2: A3 -- Duplicate "Other" sections in line items

Two-file fix targeting the root cause (confirmed by exploration):

**File 1:** `src/features/internal/bookings/EventDetailLineItemsPanel.tsx` (lines 116-134)

In `sectionBlocks` useMemo, after building blocks from `enabledBuckets`, the panel appends a synthetic "Other" for unplaced items. But `enabledBuckets` already has an "Other" bucket (from catalog). Fix: merge unplaced items into the existing "Other" bucket if one exists.

```typescript
// Replace the simple blocks.push with:
const existingOther = blocks.find(b => b.sectionName.toLowerCase() === 'other');
if (existingOther) {
  existingOther.items = [...existingOther.items, ...otherItems];
  existingOther.isOther = true;
} else {
  blocks.push({ sectionName: 'Other', items: otherItems, isOther: true });
}
```

**File 2:** `src/lib/propertySectionCatalog.ts` (lines 39-81)

`mergeDuplicateSectionBuckets()` explicitly skips merging "Other" buckets. Fix: merge them like any other section.

```typescript
// After merging rest, consolidate multiple Other buckets into one
if (other.length > 1) {
  const mergedOther = { sectionName: 'Other', documentSections: other.flatMap(b => b.documentSections), items: other.flatMap(b => b.items) };
  return [...merged, mergedOther];
}
return [...merged, ...other];
```

---

### Fix 3: A4 -- Empty workspace context panel

**File:** `src/features/internal/bookings/BookingEventsWorkspaceView.tsx`

After `contextTab` state init (line 167), add a `useEffect` + `useRef` to auto-open `'source'` tab when `hasExtractionJobs` is true on first load:

```typescript
const hasAutoOpenedContextRef = useRef(false);
useEffect(() => {
  if (hasAutoOpenedContextRef.current || contextTab !== null) return;
  if (hasExtractionJobs) {
    hasAutoOpenedContextRef.current = true;
    setContextTab('source');
  }
}, [hasExtractionJobs]);
```

---

## GROUP B: Staff Modal + Dead Code Cleanup (frontend-only)

### Fix 4: A1 -- Staff upload modal branding

**File 1:** `src/pages/client/LandingWelcomeModal.tsx`

- Add `staffMode?: boolean` to `Props` type (line ~45)
- Destructure in component
- Lines 322-361: Wrap the `<h1>{hotelName}</h1>` + blue underline + city subtitle in a conditional:
  - `staffMode` true: show compact label `"UPLOAD & EXTRACT"` in mono font
  - `staffMode` false: keep existing hotel branding
- Lines ~624-640 (upload view): Change heading/subtext conditionally:
  - Staff: "Upload Agenda Document" / "Upload a BEO, PDF, or spreadsheet to extract event line items."
  - Client: keep existing copy

**File 2:** `src/features/internal/bookings/BookingEventsWorkspaceView.tsx` (line 890-896)

Add `staffMode={!isClient}` to the `<LandingWelcomeModal>` render.

---

### Fix 5: A6/A2 -- Remove dead "Coming soon" upload buttons

**File 1:** `src/components/shell/SectionAiUploadButton.tsx` (line 15)

Change `comingSoon = true` default to `comingSoon = false`.

**File 2:** `src/features/internal/bookings/BookingDetailView.tsx`

- Lines 466-469: Remove `comingSoon` prop from `SectionAiUploadButton`
- Add `agendaUploadContext` useMemo (same pattern as `BookingEventsWorkspaceView` lines 180-204)
- Lines 717-722: Replace `<BookingAiUploadDrawer>` with `<LandingWelcomeModal open={aiUploadOpen} startInUpload context={agendaUploadContext} staffMode onStartForm={() => setAiUploadOpen(false)} onClose={() => setAiUploadOpen(false)} />`
- Add import for `LandingWelcomeModal`, remove `BookingAiUploadDrawer` import

**File 3:** `src/features/internal/bookings/EventDetailView.tsx`

Same changes as BookingDetailView (lines 265-268: remove `comingSoon`; replace drawer with modal).

**File 4:** `src/features/internal/bookings/BookingEventsWorkspaceView.tsx`

- Remove `'upload'` from `ContextTab` type (line 66) and `CONTEXT_TAB_LABELS` (line 69)
- Remove `contextTab === 'upload'` branch (lines 774-776) and `BookingAiUploadPanel` import

**Delete 2 files:**
- `src/features/internal/bookings/BookingAiUploadPanel.tsx`
- `src/features/internal/bookings/BookingAiUploadDrawer.tsx`

---

## GROUP C: Extraction Review UI Rework (frontend + backend)

### Fix 6: Rearrange 3-panel layout + shrink mapping

**File:** `src/pages/client/extraction/ExtractionThreePanelView.tsx`

Current column order: Source (26%) | Items (44%) | Mapping (30%)
New column order: **Source (45%) | Mapping (15%) | Items (40%)**

**Step 6a:** Reorder the three child components inside the flex container (lines 364-430). Move `ExtractionMappingPanel` to second position (between source and items).

**Step 6b:** Update flex values:

| Panel | Before | After |
|-------|--------|-------|
| `ExtractionSourcePanel` | `flex: '0 0 26%', minWidth: 180` | `flex: '0 0 45%', minWidth: 280` |
| `ExtractionMappingPanel` | `flex: '0 0 30%', minWidth: 200` | `flex: '0 0 15%', minWidth: 140` |
| `ExtractionItemsPanel` | `flex: '1 1 44%', minWidth: 260` | `flex: '1 1 40%', minWidth: 240` |

Also update the inline styles in each panel's own file:
- `ExtractionSourcePanel.tsx` lines 74-82: Change flex to `'0 0 45%'`, minWidth to `280`, change `borderRight` to `borderRight: '1px solid var(--admin-border)'`
- `ExtractionMappingPanel.tsx` lines 47-54: Change flex to `'0 0 15%'`, minWidth to `140`, add `borderRight: '1px solid var(--admin-border)'`
- `ExtractionItemsPanel.tsx` lines 74-82: Change flex to `'1 1 40%'`, minWidth to `240`, **remove** `borderRight` (now rightmost panel)

---

### Fix 7: PDF viewer tab in Source panel

**Requires backend endpoint first (Fix 7a), then frontend (Fix 7b).**

**Fix 7a -- Backend: Serve uploaded PDF from ADLS**

**File:** `backend/conference_services/booking_mirror/api/extraction_routes.py`

Add a new endpoint that streams the original uploaded file from ADLS:

```python
@router.get("/portal/{session_token}/extract/{job_id}/source-file")
def get_extraction_source_file(request, session_token: str, job_id: int):
    # 1. Validate session_token against confserv_booking_mirror_job
    # 2. Fetch extraction job row, get adls_file_path and original_file_name
    # 3. If adls_file_path is NULL, return 404
    # 4. Download bytes from ADLS via download_adls_blob()
    # 5. Determine content_type from original_file_name extension
    # 6. Return HttpResponse(file_bytes, content_type=content_type,
    #      headers={'Content-Disposition': f'inline; filename="{original_file_name}"'})
```

Also add a staff-auth variant:

```python
@router.get("/bookings/{booking_id}/extraction-source-file/{job_id}", auth=Auth())
def get_extraction_source_file_staff(request, booking_id: int, job_id: int):
    # Same logic but validates booking_id ownership + staff JWT
```

**Dependencies:** `download_adls_blob()` already exists in `backend/adls_storage.py` (used by `_get_file_bytes()` in extraction). Reuse that.

Add RTK Query endpoints in frontend `src/services/bookingEventsApi.ts`:
- `getExtractionSourceFileUrl` -- returns the URL string (not a query, just builds URL)

**Fix 7b -- Frontend: Tab toggle in Source panel**

**File:** `src/pages/client/extraction/ExtractionSourcePanel.tsx`

- Add `sourceFileUrl?: string | null` prop
- Add local state: `activeTab: 'text' | 'pdf'` (default `'text'`)
- Render a small tab bar below the "SOURCE DOCUMENT" header:

```tsx
<div style={{ display: 'flex', gap: 4, padding: '4px 8px', borderBottom: '1px solid var(--admin-border)' }}>
  <button onClick={() => setActiveTab('text')} style={activeTab === 'text' ? activeStyle : inactiveStyle}>
    Text
  </button>
  <button onClick={() => setActiveTab('pdf')} style={activeTab === 'pdf' ? activeStyle : inactiveStyle}>
    PDF
  </button>
</div>
```

- When `activeTab === 'text'`: render existing draggable `SourceLineDraggable` rows (lines 106-117, unchanged)
- When `activeTab === 'pdf'`: render `<iframe src={sourceFileUrl} style={{ flex: 1, border: 'none' }} />`. Note: drag-and-drop from source lines is not available in PDF mode -- this is acceptable since users switch back to text mode when they need to drag
- If `sourceFileUrl` is null/undefined, hide the PDF tab button entirely (show text-only, no tab bar)
- For non-PDF file types (docx, xlsx, csv), also hide the PDF tab -- check `originalFileName` extension. Only show when extension is `.pdf`. Pass `originalFileName` from `ExtractionThreePanelView` (available from `statusData.job.original_file_name`)

**File:** `src/pages/client/extraction/ExtractionThreePanelView.tsx`

- Accept `propertyId` and `sessionToken` (already has `sessionToken`)
- Build `sourceFileUrl` from `sessionToken` + `jobId`:

```typescript
const sourceFileUrl = useMemo(() =>
  `${apiBase}/booking-events/portal/${sessionToken}/extract/${jobId}/source-file`,
  [sessionToken, jobId]
);
```

- Pass to `ExtractionSourcePanel`:

```tsx
<ExtractionSourcePanel
  sourceText={sourceDocumentText ?? ''}
  highlightSnippet={highlightSnippet}
  sourceFileUrl={sourceFileUrl}
/>
```

---

### Fix 8: Mapping panel sections from property catalog

**File 1:** `src/pages/client/extraction/ExtractionThreePanelView.tsx`

- Add `propertyId?: number` to `Props` type
- Import and call `useListDocumentSectionsForPropertyQuery`, `useListPropertyItemsForPropertyQuery`, `useListSectionRevClassesForPropertyQuery` (conditional on `propertyId`)
- Import `getEnabledSectionBuckets` from `@/lib/eventLineItemSections`
- Replace the `sections` useMemo (lines 108-115) with catalog-based sections:

```typescript
const catalogSections = useMemo(() => {
  if (!propertyId || !docSections || !catalogItems || !revClasses) return null;
  const buckets = getEnabledSectionBuckets(propertyId, docSections, catalogItems, revClasses);
  return buckets.map(b => b.sectionName);
}, [propertyId, docSections, catalogItems, revClasses]);

const sections = useMemo(() => {
  if (catalogSections) return catalogSections;
  // Fallback to extraction result sections (portal without propertyId)
  const s = new Set<string>();
  for (const r of displayResults) {
    const sec = (targetSectionByResult.get(r.id) || r.target_beo_section || r.beo_section || 'Other').trim() || 'Other';
    s.add(sec);
  }
  return [...s].sort();
}, [catalogSections, displayResults, targetSectionByResult]);
```

**File 2:** `src/pages/client/extraction/ExtractionMappingPanel.tsx`

- Remove the hardcoded fallback (line 44): `const sectionList = sections.length > 0 ? sections : ['Food', 'Beverage', 'Setup', 'Additional', 'Other'];`
- Replace with: `const sectionList = sections;` (parent now always provides a meaningful list)

**File 3:** `src/pages/client/LandingWelcomeModal.tsx`

- Pass `propertyId` down to `ExtractionThreePanelView`:

```tsx
<ExtractionThreePanelView
  ...existingProps
  propertyId={data?.property?.id ?? booking?.mirror_property_id}
/>
```

**File 4:** `src/features/internal/bookings/BookingEventsWorkspaceView.tsx`

- The `agendaUploadContext` already includes `property`. Ensure `propertyId` is available from the booking data and threaded to the modal -> three-panel view.

---

### Fix 9: Approve All + Per-Section Approve buttons

**CRITICAL:** `handleApprove` (line 154) fires an individual `POST /results/{id}/approve` per item. Calling it in a loop for "Approve All" on 55 items would blast 55 simultaneous HTTP requests. Instead, use the existing **`useBulkApproveExtractionResultsMutation`** (exported at `bookingEventsApi.ts` line 832, never imported anywhere today). The backend endpoint already exists: `POST /portal/{token}/extract/{job_id}/results/bulk-approve` (extraction_routes.py line 670) accepting `{ result_ids: number[] }`.

**File 1:** `src/pages/client/extraction/ExtractionThreePanelView.tsx`

Import the bulk mutation:

```typescript
import { useBulkApproveExtractionResultsMutation } from '@/services/bookingEventsApi';
```

Wire it up:

```typescript
const [bulkApprove] = useBulkApproveExtractionResultsMutation();
```

Add "Approve All" handler (uses bulk endpoint, NOT individual handleApprove loop):

```typescript
const handleApproveAll = useCallback(async () => {
  const unapproved = displayResults.filter(r =>
    !rejectedIds.has(r.id) && !approvalState.get(r.id)
  );
  if (unapproved.length === 0) return;
  // Optimistically update local state
  setApprovalState(prev => {
    const next = new Map(prev);
    for (const r of unapproved) next.set(r.id, true);
    return next;
  });
  // Single bulk API call
  try {
    await bulkApprove({
      sessionToken,
      jobId,
      resultIds: unapproved.map(r => r.id),
    }).unwrap();
  } catch { /* local state still reflects intent */ }
}, [displayResults, rejectedIds, approvalState, bulkApprove, sessionToken, jobId]);
```

Add "Approve Section" handler (also uses bulk endpoint):

```typescript
const handleApproveSection = useCallback(async (sectionName: string) => {
  const sectionResults = displayResults.filter(r => {
    const sec = (targetSectionByResult.get(r.id) || r.target_beo_section || r.beo_section || 'Other').trim() || 'Other';
    return sec === sectionName && !rejectedIds.has(r.id) && !approvalState.get(r.id);
  });
  if (sectionResults.length === 0) return;
  setApprovalState(prev => {
    const next = new Map(prev);
    for (const r of sectionResults) next.set(r.id, true);
    return next;
  });
  try {
    await bulkApprove({
      sessionToken,
      jobId,
      resultIds: sectionResults.map(r => r.id),
    }).unwrap();
  } catch { /* local state still reflects intent */ }
}, [displayResults, targetSectionByResult, rejectedIds, approvalState, bulkApprove, sessionToken, jobId]);
```

Pass both to children.

**Render "Approve All" button** in the footer bar (lines 440-496), between "Reject all remaining" and "Apply N approved items":

```tsx
<button
  type="button"
  onClick={handleApproveAll}
  style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid var(--accent-blue)', background: 'transparent', color: 'var(--accent-blue)', font: '500 11px/1 var(--font-sans)', cursor: 'pointer' }}
>
  Approve all remaining
</button>
```

**File 2:** `src/pages/client/extraction/ExtractionItemsPanel.tsx`

- Add `onApproveSection?: (sectionName: string) => void` prop
- In each section header (where section name + count is shown), add a small "Approve section" button:

```tsx
<button onClick={() => onApproveSection?.(sectionName)} style={{ ... }}>
  Approve section
</button>
```

---

### Fix 10: HOTEL BARDO SAVANNAH heading in extraction view

This is already addressed by **Fix 4 (A1)** -- when `staffMode` is true, the `<h1>{hotelName}</h1>` is replaced with a compact "UPLOAD & EXTRACT" label. No additional work needed beyond Fix 4.

---

## GROUP D: BEO Download + Table Config (frontend + backend)

### Fix 11: BEO PDF Download button

**Approach:** Client-side using `html2pdf.js` (already installed in `package.json`, zero imports today).

**File 1:** `src/components/shared/BeoDocumentView.tsx`

- Line 601: The outer wrapper is `<div style={S.page}>` with no `id`. Add `id="beo-document"`:

```tsx
// BEFORE (line 601):
<div style={S.page}>

// AFTER:
<div id="beo-document" style={S.page}>
```

- Export a `downloadBeoAsPdf` utility function (at bottom of file, before `export default`):

```typescript
import html2pdf from 'html2pdf.js';

export async function downloadBeoAsPdf(elementId: string, filename: string) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const opt = {
    margin: [0.25, 0.35],
    filename,
    image: { type: 'jpeg', quality: 0.95 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
    pagebreak: { mode: ['css', 'legacy'] },
  };
  await html2pdf().set(opt).from(el).save();
}
```

**File 2:** `src/features/internal/bookings/BookingEventsWorkspaceView.tsx`

- When `centerView === 'beo'`, render a download button in the toolbar near `SectionBeoPreviewButton`:

```tsx
{centerView === 'beo' && (
  <button
    onClick={() => downloadBeoAsPdf('beo-document', `BEO_${booking?.booking_name || 'document'}.pdf`)}
    title="Download BEO as PDF"
    style={{ ... }}
  >
    <DownloadIcon /> Download PDF
  </button>
)}
```

**File 3:** `src/features/internal/bookings/BookingBeoPreviewDrawer.tsx`

- Add the same download button in the drawer header

---

### Fix 12: Empty table column config panels

**Two-part fix: backend seed + frontend fallback.**

**Fix 12a -- Backend: Document and verify seed**

The seed command already exists: `python manage.py apply_confserv_table_view_ddl`

**File:** `backend/conference_services/booking_mirror/management/commands/apply_confserv_table_view_ddl.py`

Verify it seeds all 6 view keys: `admin.bookings`, `admin.booking_detail.job`, `admin.booking_detail.booking`, `admin.booking_detail.events`, `admin.event_detail.event`, `admin.event_detail.items`.

**Action:** Run this command against the production MSSQL database. Add it to deployment docs/scripts.

**Fix 12b -- Frontend: Fallback in `TableViewColumnEditor`**

**File:** `src/features/tableViews/TableViewColumnEditor.tsx`

The editor shows "0 of 0 columns visible" because `catalog` = `detail?.columns ?? []` (line 30) is empty when the API returns no columns. The `useEffect` (lines 36-45) calls `buildColumnEditorState(catalog, ...)` which produces empty `order`/`hidden` when `catalog` is `[]`. No fallback to the frontend registry.

**Root cause confirmed:** `buildColumnEditorState` (in `buildColumnEditorState.ts`) iterates `catalog.map(c => c.column_key)` -- if `catalog` is empty, `allKeys` is `[]`, and `order` is `[]`.

**Fix:** After the existing `useEffect`, add a fallback effect that reads from the registry:

```typescript
import { getTableViewColumnRegistry } from './registry';

// After existing useEffect (line 45), add fallback:
useEffect(() => {
  if (order.length > 0 || isLoading) return;
  // API returned empty catalog -- use frontend registry as fallback
  const reg = getTableViewColumnRegistry(viewKey);
  if (!reg) return;
  const keys = Object.keys(reg);
  setOrder(keys);
  setHidden(new Set());
}, [order.length, isLoading, viewKey]);
```

**Also add error handling** -- currently `isError` from the query is not destructured. Add:

```typescript
const { data: detail, isLoading, isError } = useGetTableViewQuery(viewKey, { ... });

// Show error state in the render:
{isError && (
  <div style={{ padding: 12, font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
    Could not load column configuration from server. Showing default columns.
  </div>
)}
```

Also add error state handling -- if the API query has `isError`, show a warning message instead of silent empty state.

**For Inbox and Clients tabs** (`comingSoon: true` in `mainTablesConfig.ts`): These correctly show a placeholder. No change needed unless you want to build them now.

---

## Summary of ALL file changes

### Frontend files to modify (14 files):

| File | Fixes | Changes |
|------|-------|---------|
| `src/features/bookings/filters/csBookingsFilterConstants.ts` | Fix 1 | Default bucket + reorder array |
| `src/features/internal/bookings/EventDetailLineItemsPanel.tsx` | Fix 2 | Merge "Other" buckets |
| `src/lib/propertySectionCatalog.ts` | Fix 2 | Fix mergeDuplicateSectionBuckets |
| `src/features/internal/bookings/BookingEventsWorkspaceView.tsx` | Fix 3, 4, 5, 11 | Auto-open source tab; pass staffMode; remove upload tab type; BEO download button |
| `src/pages/client/LandingWelcomeModal.tsx` | Fix 4, 8 | staffMode prop; pass propertyId to three-panel |
| `src/components/shell/SectionAiUploadButton.tsx` | Fix 5 | comingSoon default false |
| `src/features/internal/bookings/BookingDetailView.tsx` | Fix 5 | Wire to LandingWelcomeModal |
| `src/features/internal/bookings/EventDetailView.tsx` | Fix 5 | Wire to LandingWelcomeModal |
| `src/pages/client/extraction/ExtractionThreePanelView.tsx` | Fix 6, 8, 9 | Reorder panels; catalog sections; approve handlers |
| `src/pages/client/extraction/ExtractionSourcePanel.tsx` | Fix 6, 7 | New flex width; PDF tab |
| `src/pages/client/extraction/ExtractionMappingPanel.tsx` | Fix 6, 8 | New flex width; remove hardcoded fallback |
| `src/pages/client/extraction/ExtractionItemsPanel.tsx` | Fix 6, 9 | New flex width; per-section approve button |
| `src/components/shared/BeoDocumentView.tsx` | Fix 11 | Add id + downloadBeoAsPdf utility |
| `src/features/tableViews/TableViewColumnEditor.tsx` | Fix 12 | Registry fallback + error state |

### Frontend files to delete (2 files):

- `src/features/internal/bookings/BookingAiUploadPanel.tsx`
- `src/features/internal/bookings/BookingAiUploadDrawer.tsx`

### Backend files to modify (1 file):

| File | Fixes | Changes |
|------|-------|---------|
| `conference_services/booking_mirror/api/extraction_routes.py` | Fix 7 | New endpoint to serve source PDF from ADLS |

### Backend ops action (1 command):

- Run `python manage.py apply_confserv_table_view_ddl` on production DB (Fix 12)

---

## Implementation order (dependency-aware)

```
Phase 1 -- Independent quick fixes (can run in parallel):
  Fix 1: T1 default tab (1 file)
  Fix 2: A3 duplicate Other (2 files)
  Fix 3: A4 empty context panel (1 file)

Phase 2 -- Staff modal + dead code (sequential):
  Fix 4: A1 staff modal branding (2 files)
  Fix 5: A6 dead upload buttons (4 files + 2 deletes)

Phase 3 -- Extraction UI rework (sequential, depends on Fix 4):
  Fix 6: Layout reorder (4 files)
  Fix 7a: Backend PDF endpoint (1 backend file) -- can run parallel with Fix 6
  Fix 7b: Frontend PDF tab (2 files, depends on Fix 7a)
  Fix 8: Catalog sections in mapping (4 files)
  Fix 9: Approve all buttons (2 files, depends on Fix 6)

Phase 4 -- Finishing touches:
  Fix 11: BEO download (3 files)
  Fix 12: Table column config (1 file + ops command)
```

---

## Edge cases and defensive checks

- **Fix 1:** If user has localStorage with `bucket=prospect`, the `CsBookingsListContext` initializer may override. Check if bucket is persisted in localStorage -- if so, clear on first load after deploy. (Current code: `useState(DEFAULT_BOOKING_BUCKET)` -- no localStorage, safe.)
- **Fix 2:** Items with `beo_section = null` AND `document_section_name = null` must still land in "Other", not create a blank-named section. The `|| 'Other'` fallback handles this.
- **Fix 5:** Before deleting `BookingAiUploadDrawer`, verify no route or component imports it besides `BookingDetailView`. (Confirmed: only 1 import.)
- **Fix 6:** Mapping panel at 15% width means section names must truncate with ellipsis. Add `overflow: hidden; textOverflow: ellipsis; whiteSpace: nowrap` to section name labels.
- **Fix 7:** If `adls_file_path` is NULL (upload failed), backend returns 404 and frontend hides the PDF tab entirely.
- **Fix 7:** PDF iframe needs `sandbox="allow-same-origin"` for security. Non-PDF files (docx, xlsx) won't render in iframe -- hide PDF tab for non-PDF file types (check `original_file_name` extension).
- **Fix 8:** Portal context (`PortalContext`) already has `documentSections` but not `catalogItems` or `revClasses`. For the portal path (client mode), fall back to extraction result sections since catalog queries require staff auth. Only use catalog sections when `propertyId` is available AND queries succeed.
- **Fix 9:** "Approve all" MUST use `useBulkApproveExtractionResultsMutation` (single POST with `result_ids: number[]`), NOT loop over `handleApprove`. The bulk backend endpoint exists at line 670 of `extraction_routes.py` and accepts `BulkApproveIn { result_ids }`. The `handleApproveSection` must also use bulk. Individual `handleApprove` stays for single-checkbox use only.
- **Fix 11:** `html2pdf.js` may not handle multi-page BEOs well. Test with BEOs having 3+ events. The `pagebreak` option with `mode: ['css', 'legacy']` should handle page breaks at event boundaries. Add `page-break-before: always` CSS to each event section in `BeoDocumentView`.
- **Fix 12:** The `apply_confserv_table_view_ddl` command is idempotent (uses MERGE/upsert). Safe to run multiple times. If run fails (not MSSQL), the frontend fallback ensures panels still work.

---

## What is NOT in this plan (deferred)

- Inbox table and Clients table column definitions (marked `comingSoon` in config)
- English-only extraction quality (backend prompt changes)
- K8s bridge / production extraction pipeline changes
- Client portal E2E testing (after Larissa validation)
- Event mapper/gaps UI improvements
- Toast on drag fail / refetch polish
- T6 catalog labels / T8 BEO rules
