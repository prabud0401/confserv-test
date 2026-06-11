---
name: Source DnD and History
overview: "Two features in one plan: (1) Make source document lines draggable into section zones and extracted items panel to create new REVIEW items, and (2) Wire extraction source documents into the workspace History panel for any booking with extraction jobs."
todos:
  - id: source-draggable
    content: "Step 1: Rewrite ExtractionSourcePanel with line-by-line draggable chips"
    status: completed
  - id: section-header-droppable
    content: "Step 2: Make section headers droppable in ExtractionItemsPanel"
    status: completed
  - id: handle-drag-end
    content: "Step 3: Extend handleDragEnd for source-line drops + DragOverlay (Step 6)"
    status: completed
  - id: backend-create-result
    content: "Step 4: Add POST /results backend endpoint + CreateResultIn schema"
    status: completed
  - id: rtk-create-result
    content: "Step 5: Add createExtractionResult RTK Query mutation"
    status: completed
  - id: db-extraction-fk
    content: "Step 7: Migration for extraction_result_id on event items + greenfield/dbml update"
    status: completed
  - id: apply-set-fk
    content: "Step 8: Set extraction_result_id on Apply in extraction_routes.py"
    status: completed
  - id: backend-source-endpoints
    content: "Steps 9-10: Backend GET endpoints for booking and item extraction source"
    status: completed
  - id: rtk-source-queries
    content: "Step 11: RTK Query endpoints for extraction source retrieval"
    status: completed
  - id: source-doc-tab
    content: "Step 12: Rewrite SourceDocTab with real extraction data"
    status: completed
  - id: wire-source-tab
    content: "Step 13: Wire SourceDocTab into BookingEventsWorkspaceView as context tab"
    status: completed
  - id: item-type-update
    content: "Step 14: Add extraction_result_id to BookingEventItemFullRow type + backend SELECT"
    status: completed
isProject: false
---

# Source Document Drag-and-Drop + History Source Panel

## Feature 1: Source Document Draggable Lines

### Goal
Split the source document text into individual lines. Each non-empty line becomes a draggable chip that can be dropped onto:
- A **SectionDropZone** in the Delphi Mapping panel (right) -- creates a new REVIEW result assigned to that section
- A **section header** in the Extracted Items panel (middle) -- same behavior, creates under that section

### Current State

- `ExtractionSourcePanel` renders `sourceText` in a single `<pre>` tag with plain text highlighting via `>>> snippet <<<` markers
- Only `ExtractionResultRow` is draggable today (via `useDraggable` from `@dnd-kit/core`)
- Only `SectionDropZone` in `ExtractionMappingPanel` is droppable (via `useDroppable`)
- `ExtractionItemsPanel` section headers are plain `<div>`s, not droppable
- `handleDragEnd` in `ExtractionThreePanelView` only handles `resultId` + `sectionName` payloads

### Implementation Steps

#### Step 1: Rewrite `ExtractionSourcePanel` to render line-by-line draggable chips

**File:** [ExtractionSourcePanel.tsx](D:/BlueOcean main/ConfServ/frontend.highgate_conference_services/src/pages/client/extraction/ExtractionSourcePanel.tsx)

**Changes:**
- Split `sourceText` by `\n` and filter out empty / whitespace-only lines
- Each line becomes a `SourceLineDraggable` component using `useDraggable` from `@dnd-kit/core`
  - Draggable ID: `source-line-${index}`
  - Draggable data: `{ type: 'source-line', text: lineText, lineIndex: index }`
- Styling per line:
  - Default: transparent background, `cursor: grab`, light left border on hover
  - When `highlightSnippet` matches (line contains the snippet): amber/yellow background highlight using `<mark>` or inline background style
  - When dragging (`isDragging`): `opacity: 0.5`
- Keep the scrollable container, switch from `<pre>` to a `<div>` with `font: 400 11px/1.45 var(--font-mono)` and `whiteSpace: pre-wrap`
- Each line div has a small drag grip icon (optional, can use the whole line as handle)

**Key code pattern for each line:**
```tsx
function SourceLineDraggable({ text, index, isHighlighted }: Props) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `source-line-${index}`,
    data: { type: 'source-line', text, lineIndex: index },
  });
  return (
    <div ref={setNodeRef} {...listeners} {...attributes}
      style={{
        padding: '1px 6px',
        cursor: 'grab',
        opacity: isDragging ? 0.5 : 1,
        background: isHighlighted ? 'rgba(234, 179, 8, 0.15)' : 'transparent',
        borderRadius: 2,
      }}>
      {text}
    </div>
  );
}
```

#### Step 2: Make section headers droppable in `ExtractionItemsPanel`

**File:** [ExtractionItemsPanel.tsx](D:/BlueOcean main/ConfServ/frontend.highgate_conference_services/src/pages/client/extraction/ExtractionItemsPanel.tsx)

**Changes:**
- Wrap each section header div (currently `{section} ({items.length})`) in a new `SectionHeaderDropZone` component
- Uses `useDroppable` with:
  - ID: `items-section-${sectionName}`
  - Data: `{ sectionName }`
- Visual feedback: dashed border + accent blue background when `isOver`
- This reuses the same `sectionName` data shape as `SectionDropZone` in the mapping panel

#### Step 3: Extend `handleDragEnd` to handle source-line drops

**File:** [ExtractionThreePanelView.tsx](D:/BlueOcean main/ConfServ/frontend.highgate_conference_services/src/pages/client/extraction/ExtractionThreePanelView.tsx)

**Changes to `handleDragEnd`:**

```
Current flow:
  active.data.resultId + over.data.sectionName → reassign existing result

New flow:
  1. Check active.data.type
  2. If type === 'source-line':
     a. Read active.data.text (the raw line)
     b. Read over.data.sectionName (target section)
     c. If no sectionName on drop target → return (invalid drop)
     d. Call NEW backend endpoint to create a new extraction result:
        POST /portal/{token}/extract/{jobId}/results
        Body: { item_name: text, beo_section: sectionName, match_status: 'REVIEW' }
     e. On success: add the new result to local state (or invalidate RTK cache to refetch status)
  3. If no type (legacy): treat as resultId reassignment (existing behavior)
```

**New local state management:**
- Add `const [localResults, setLocalResults] = useState<ExtractionResult[]>(results)` and sync with `results` prop
- On successful source-line drop: append the new result to `localResults` with the returned `id`
- Pass `localResults` instead of `results` to child panels
- Initialize `edits` map entry for the new result

#### Step 4: Add backend endpoint to create extraction result from raw text

**File:** [extraction_routes.py](D:/BlueOcean main/ConfServ/backend.highgate_conference_services/conference_services/booking_mirror/api/extraction_routes.py)

**New endpoint:**
```
POST /portal/{session_token}/extract/{job_id}/results
Auth: None (portal token auth)
Body: CreateResultIn { item_name: str, beo_section: str, match_status: str = 'REVIEW', snippet: str? }
Response: ExtractionResultOut (the newly created row)
```

**Logic:**
1. Validate session token + job ownership (reuse `_validate_result_job` pattern)
2. Verify job status is COMPLETE
3. Call `insert_extraction_result()` with:
   - `extraction_job_id=job_id`
   - `mirror_event_id=None` (will be set via target_event_id on approve)
   - `property_item_id=None`
   - `item_name=body.item_name`
   - `beo_section=body.beo_section`
   - `confidence=0.0`
   - `snippet=body.snippet` (optional, could be the line text itself truncated)
   - `match_status='REVIEW'`
4. Return the full `ExtractionResultOut`

**New schema:**

**File:** [extraction_schemas.py](D:/BlueOcean main/ConfServ/backend.highgate_conference_services/conference_services/booking_mirror/api/extraction_schemas.py)

```python
class CreateResultIn(Schema):
    item_name: str
    beo_section: str
    match_status: str = 'REVIEW'
    snippet: Optional[str] = None
```

#### Step 5: Add RTK Query endpoint for creating result

**File:** [bookingEventsApi.ts](D:/BlueOcean main/ConfServ/frontend.highgate_conference_services/src/services/bookingEventsApi.ts)

```typescript
createExtractionResult: builder.mutation<
  ExtractionResultOut,
  { sessionToken: string; jobId: number; body: { item_name: string; beo_section: string; match_status?: string; snippet?: string } }
>({
  query: ({ sessionToken, jobId, body }) => ({
    url: `${BASE}/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/results`,
    method: 'POST',
    body,
  }),
}),
```

Export `useCreateExtractionResultMutation`.

#### Step 6: Add `DragOverlay` for visual drag feedback

**File:** [ExtractionThreePanelView.tsx](D:/BlueOcean main/ConfServ/frontend.highgate_conference_services/src/pages/client/extraction/ExtractionThreePanelView.tsx)

- Import `DragOverlay` from `@dnd-kit/core`
- Add `onDragStart` handler to track `activeDragData` state
- Render `<DragOverlay>` inside `DndContext`:
  - If dragging source-line: show a compact pill with the line text (truncated to ~60 chars) with a blue accent border
  - If dragging result row: show a mini version of the item name
- This prevents the default browser drag ghost which looks broken for custom elements

---

## Feature 2: Source Document in Workspace History

### Goal
When viewing an item in the workspace History panel, if the booking has any extraction job, show the source document text with the item's snippet highlighted. This connects applied AI items back to the original uploaded document.

### Current State

- History panel (`BookingFieldHistoryPanel`) shows field-level changelog grouped by event/section/item
- Applied AI items have `changed_by: 'ai'` or `'review'` in changelog
- Event items have `source` column (`ai` / `review` / `delphi` / `manual`) but NO `extraction_result_id`
- `SourceDocTab` exists but is hardcoded mock data, not used in `BookingEventsWorkspaceView`
- `source_document_text` lives on `confserv_extraction_job` table
- Per-result `snippet` lives on `confserv_extraction_result` table
- NO FK from `booking_mirror_event_item` to extraction results

### Implementation Steps

#### Step 7: Add `extraction_result_id` FK to event items

**DB Migration file:** Create `database/migrations/2026-05-25_event_item_extraction_fk.sql`

```sql
IF COL_LENGTH(N'confserv.booking_mirror_event_item', N'extraction_result_id') IS NULL
    ALTER TABLE [confserv].[booking_mirror_event_item]
    ADD [extraction_result_id] BIGINT NULL;
GO
```

No FK constraint (extraction results may be cleaned up independently).

**DDL file:** Update [confserv_create_tables.sql](c:/Users/prabu/OneDrive - Blue Ocean Strategic Partners/Prabudeva .Knowledge/.knowledge-BlueoceanSP/projects/.knowledge_confserv/database/confserv_create_tables.sql) greenfield definition to include the column.

**DBML:** Update [confserv_dbdiagram.dbml](c:/Users/prabu/OneDrive - Blue Ocean Strategic Partners/Prabudeva .Knowledge/.knowledge-BlueoceanSP/projects/.knowledge_confserv/database/confserv_dbdiagram.dbml).

#### Step 8: Set `extraction_result_id` on Apply

**File:** [extraction_routes.py](D:/BlueOcean main/ConfServ/backend.highgate_conference_services/conference_services/booking_mirror/api/extraction_routes.py) -- `apply_extraction` function

**Change:** After `INSERT INTO {T_EVENT_ITEM}` and getting `new_pk`, add:
```python
cols.append("extraction_result_id")
vals.append(row["id"])  # the extraction_result.id
```

This links each applied line item back to its extraction result row.

#### Step 9: Add backend endpoint for extraction source by booking

**File:** [extraction_routes.py](D:/BlueOcean main/ConfServ/backend.highgate_conference_services/conference_services/booking_mirror/api/extraction_routes.py)

**New endpoint (staff auth):**
```
GET /bookings/{booking_id}/extraction-source
Auth: Auth() (JWT)
Response: { jobs: [{ job_id, file_name, created_at, source_document_text }] }
```

**Logic:**
1. Query `confserv_extraction_job` for all COMPLETE jobs where `mirror_booking_id = booking_id`
2. Return `source_document_text`, `original_file_name`, `created_at` for each
3. Order by `created_at DESC`

**New endpoint (portal auth):**
```
GET /portal/{token}/extraction-source
Auth: None (portal token)
```

Same logic but resolves booking from token.

#### Step 10: Add backend endpoint to get extraction snippet for an item

**File:** [extraction_routes.py](D:/BlueOcean main/ConfServ/backend.highgate_conference_services/conference_services/booking_mirror/api/extraction_routes.py)

**New endpoint:**
```
GET /event-items/{item_id}/extraction-source
Auth: Auth() (JWT)
Response: { extraction_result_id, snippet, confidence, match_status, job_id, file_name, source_document_text }
```

**Logic:**
1. Read `extraction_result_id` from the event item
2. If null: return 404
3. Join to `confserv_extraction_result` to get `snippet`, `confidence`, `match_status`, `extraction_job_id`
4. Join to `confserv_extraction_job` to get `source_document_text`, `original_file_name`
5. Return all

#### Step 11: Add RTK Query endpoints for source retrieval

**File:** [bookingEventsApi.ts](D:/BlueOcean main/ConfServ/frontend.highgate_conference_services/src/services/bookingEventsApi.ts)

```typescript
getBookingExtractionSource: builder.query<
  { jobs: Array<{ job_id: number; file_name: string; created_at: string; source_document_text: string | null }> },
  number  // bookingId
>({
  query: (bookingId) => `${BASE}/bookings/${bookingId}/extraction-source`,
}),

getItemExtractionSource: builder.query<
  { extraction_result_id: number; snippet: string; confidence: number; match_status: string;
    job_id: number; file_name: string; source_document_text: string | null } | null,
  number  // itemId
>({
  query: (itemId) => `${BASE}/event-items/${itemId}/extraction-source`,
}),
```

#### Step 12: Replace mock `SourceDocTab` with real extraction source

**File:** [SourceDocTab.tsx](D:/BlueOcean main/ConfServ/frontend.highgate_conference_services/src/components/shared/context-tabs/SourceDocTab.tsx)

**Complete rewrite** -- accepts props instead of hardcoded content:

```typescript
type Props = {
  bookingId: number;
  selectedItemId?: number | null;
  sessionToken?: string; // for portal mode
};
```

**Rendering logic:**
1. Fetch `getBookingExtractionSource(bookingId)` to check if any extraction jobs exist
2. If no jobs: render "No AI extraction has been run for this booking"
3. If jobs exist: show file name + upload date header
4. If `selectedItemId` is provided: fetch `getItemExtractionSource(selectedItemId)`
   - If result exists: render source text with snippet highlighted (reuse the highlighting approach from `ExtractionSourcePanel` but with proper `<mark>` tag styling)
   - Show snippet confidence badge and match_status
5. If no item selected: show full document text without highlight, with instruction "Select a line item to see its source"

#### Step 13: Wire `SourceDocTab` into workspace History

**File:** [BookingEventsWorkspaceView.tsx](D:/BlueOcean main/ConfServ/frontend.highgate_conference_services/src/features/internal/bookings/BookingEventsWorkspaceView.tsx)

**Changes:**
- Add `'source'` to the `ContextTab` type (currently `'upload' | 'emails' | 'history'`)
- Add a "Source" tab button in the context panel toolbar (after History, before or after Emails)
- Only show the Source tab button if the booking has extraction jobs (use `getBookingExtractionSource` query, check `jobs.length > 0`)
- When `contextTab === 'source'`: render `<SourceDocTab bookingId={bookingId} selectedItemId={selectedEvent?.selectedItemId} />`
- Track selected item ID when user clicks a row in `EventDetailLineItemsPanel` -- pass it through

#### Step 14: Update `BookingEventItemFullRow` type and backend

**File:** [bookingMirror.ts](D:/BlueOcean main/ConfServ/frontend.highgate_conference_services/src/types/bookingMirror.ts)

Add to `BookingEventItemFullRow`:
```typescript
extraction_result_id: number | null;
```

**Backend:** Update the event item SELECT query in the items endpoint to include `extraction_result_id` column.

---

## Database Changes Summary

| Table | Column | Type | Purpose |
|-------|--------|------|---------|
| `booking_mirror_event_item` | `extraction_result_id` | `BIGINT NULL` | Links applied item to its extraction result |

Migration file: `2026-05-25_event_item_extraction_fk.sql` -- idempotent with `IF COL_LENGTH` guard.

---

## Files Modified (complete list)

### Frontend (7 files)

| File | Change |
|------|--------|
| `ExtractionSourcePanel.tsx` | Rewrite: line-by-line draggable chips with highlight |
| `ExtractionItemsPanel.tsx` | Add droppable section headers |
| `ExtractionThreePanelView.tsx` | Extended `handleDragEnd`, `DragOverlay`, local results state, `onDragStart` |
| `bookingEventsApi.ts` | Add `createExtractionResult`, `getBookingExtractionSource`, `getItemExtractionSource` endpoints |
| `bookingMirror.ts` | Add `extraction_result_id` to `BookingEventItemFullRow` |
| `SourceDocTab.tsx` | Complete rewrite with real data |
| `BookingEventsWorkspaceView.tsx` | Add Source context tab, wire selected item |

### Backend (3 files)

| File | Change |
|------|--------|
| `extraction_routes.py` | Add `POST .../results` (create from source line), `GET .../extraction-source` (booking + item level), set `extraction_result_id` on apply |
| `extraction_schemas.py` | Add `CreateResultIn`, source response schemas |
| `extraction_persistence.py` | No changes needed (reuses `insert_extraction_result`) |

### Database / Knowledge (4 files)

| File | Change |
|------|--------|
| `migrations/2026-05-25_event_item_extraction_fk.sql` | New migration |
| `confserv_create_tables.sql` | Add column to greenfield DDL |
| `confserv_dbdiagram.dbml` | Add column + ref |
| `migrations/README.md` | Add entry |

---

## Data Flow Diagrams

### Source line drag-and-drop

```mermaid
flowchart TD
  SourcePanel["ExtractionSourcePanel\n(line-by-line draggable)"]
  ItemsPanel["ExtractionItemsPanel\n(section headers droppable)"]
  MappingPanel["ExtractionMappingPanel\n(SectionDropZone droppable)"]
  DragEnd["handleDragEnd"]
  CreateAPI["POST /extract/{jobId}/results"]
  LocalState["localResults state + edits map"]

  SourcePanel -->|"drag source-line"| DragEnd
  ItemsPanel -->|"drop on section header"| DragEnd
  MappingPanel -->|"drop on SectionDropZone"| DragEnd
  DragEnd -->|"type=source-line"| CreateAPI
  CreateAPI -->|"new ExtractionResult"| LocalState
  LocalState -->|"re-render"| ItemsPanel
  LocalState -->|"update counts"| MappingPanel
```

### History source panel

```mermaid
flowchart TD
  Workspace["BookingEventsWorkspaceView"]
  SourceTab["Source context tab button"]
  SourceDocTab["SourceDocTab component"]
  BookingAPI["GET /bookings/{id}/extraction-source"]
  ItemAPI["GET /event-items/{id}/extraction-source"]
  Display["Full doc text + snippet highlight"]

  Workspace -->|"has extraction jobs?"| SourceTab
  SourceTab -->|"click"| SourceDocTab
  SourceDocTab --> BookingAPI
  SourceDocTab -->|"item selected"| ItemAPI
  ItemAPI -->|"snippet + source_document_text"| Display
```

---

## Edge Cases the Implementing Agent Must Handle

1. **Empty lines in source text:** Filter out lines that are empty or whitespace-only before creating draggable items. Lines less than 2 chars should also be excluded.
2. **Duplicate line text:** Multiple lines may have identical text. Use `lineIndex` (not text content) as the unique draggable ID.
3. **Long lines:** Truncate display to prevent layout overflow -- use `text-overflow: ellipsis` on the draggable div, but pass full text in drag data.
4. **Drop outside any zone:** `handleDragEnd` must check `event.over` is not null and has `sectionName` data before acting. Already guarded by `if (!sectionName) return`.
5. **Create result API failure:** If the POST fails, do NOT add the result to local state. Show a toast/console warning. The drag should appear to "snap back".
6. **Race condition on results prop:** When `results` prop updates from RTK cache (e.g. after approve/reject), sync `localResults` with it. Use a `useEffect` that merges: keep locally-added results that are not yet in `results`, replace everything else with `results`.
7. **extraction_result_id on non-AI items:** Items created by Delphi sync or manual add will have `extraction_result_id = NULL`. The Source tab must handle this gracefully (show "This item was not created from an uploaded document").
8. **Multiple extraction jobs per booking:** The History source tab should show a job selector if there are multiple COMPLETE jobs for the booking.
9. **source_document_text is null:** K8 path may not write this field yet. Show "Source document text not available" with just the file name.
10. **DragOverlay positioning:** `DragOverlay` renders in a portal by default in `@dnd-kit/core` v6. No extra work needed for cross-panel dragging, but ensure the overlay z-index is above the modal (z-index 2000+).
11. **INSERT column order:** When adding `extraction_result_id` to the apply INSERT, add it to BOTH `cols` and `vals` lists at the same position. The existing code builds columns dynamically -- append at the end.
12. **CSS variable usage:** All new components MUST use `var(--admin-*)` variables for colors. No hardcoded hex except for accent blue `var(--accent-blue)`.
