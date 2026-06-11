import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  useApproveExtractionResultMutation,
  useApplyExtractionMutation,
  useBulkApproveExtractionResultsMutation,
  useCreateExtractionResultMutation,
  useGetExtractionEventMappingQuery,
  useListDocumentSectionsForPropertyQuery,
  useListPropertyItemsForPropertyQuery,
  useListSectionRevClassesForPropertyQuery,
  useGetPropertyCatalogConfigQuery,
  useRejectExtractionResultMutation,
  useUpdateExtractionResultMutation,
} from '@/services/bookingEventsApi';
import { buildCatalogPortalConfigMaps } from '@/lib/catalogPortalConfig';
import { getEnabledSectionBuckets } from '@/lib/eventLineItemSections';
import { apiErrorMessage, notifyError } from '@/lib/notify';
import type { BookingEventRow, ExtractionResult } from '@/types/bookingMirror';
import ExtractionEventMapper from './ExtractionEventMapper';
import ExtractionItemsPanel from './ExtractionItemsPanel';
import ExtractionMappingPanel from './ExtractionMappingPanel';
import ExtractionSourcePanel from './ExtractionSourcePanel';
import type { ResultEditState } from './ExtractionResultRow';
import { formatExtractionItemLabel } from './extractionDisplayLabels';

type Props = {
  sessionToken: string;
  jobId: number;
  results: ExtractionResult[];
  events: BookingEventRow[];
  sourceDocumentText: string | null;
  originalFileName?: string | null;
  propertyId?: number;
  hasEventGaps: boolean;
  onApplyDone: () => void;
  onClose?: () => void;
};

type ActiveDrag =
  | { type: 'source-line'; text: string }
  | { type: 'result'; itemName: string }
  | null;

function buildEditsMap(rows: ExtractionResult[]): Map<number, ResultEditState> {
  const m = new Map<number, ResultEditState>();
  for (const r of rows) {
    m.set(r.id, {
      item_name: formatExtractionItemLabel(r.item_name),
      extracted_quantity: r.extracted_quantity != null ? String(r.extracted_quantity) : '',
      extracted_unit_price: r.extracted_unit_price != null ? String(r.extracted_unit_price) : '',
    });
  }
  return m;
}

function mergeResults(server: ExtractionResult[], localOnly: ExtractionResult[]): ExtractionResult[] {
  const ids = new Set(server.map((r) => r.id));
  const extra = localOnly.filter((r) => !ids.has(r.id));
  return [...server, ...extra];
}

const ExtractionThreePanelView: React.FC<Props> = ({
  sessionToken,
  jobId,
  results,
  events,
  sourceDocumentText,
  originalFileName,
  propertyId,
  hasEventGaps,
  onApplyDone,
  onClose,
}) => {
  const [showMapper, setShowMapper] = useState(hasEventGaps);
  const [activeEventId, setActiveEventId] = useState<number | null>(events[0]?.id ?? null);
  const [localResults, setLocalResults] = useState<ExtractionResult[]>(results);
  const [approvalState, setApprovalState] = useState<Map<number, boolean>>(() => new Map());
  const [rejectedIds, setRejectedIds] = useState<Set<number>>(() => new Set());
  const [edits, setEdits] = useState<Map<number, ResultEditState>>(() => buildEditsMap(results));
  const [highlightSnippet, setHighlightSnippet] = useState<string | null>(null);
  const [targetSectionByResult, setTargetSectionByResult] = useState<Map<number, string>>(() => new Map());
  const [activeDrag, setActiveDrag] = useState<ActiveDrag>(null);

  useEffect(() => {
    setLocalResults((prev) => mergeResults(results, prev));
  }, [results]);

  const displayResults = localResults;

  useEffect(() => {
    setEdits((prev) => {
      const next = buildEditsMap(displayResults);
      for (const r of displayResults) {
        if (prev.has(r.id)) next.set(r.id, prev.get(r.id)!);
      }
      return next;
    });
  }, [displayResults]);

  const { data: eventMapping } = useGetExtractionEventMappingQuery(
    { sessionToken, jobId },
    { skip: !sessionToken || !jobId },
  );
  const [approveResult] = useApproveExtractionResultMutation();
  const [bulkApprove] = useBulkApproveExtractionResultsMutation();
  const [rejectResult] = useRejectExtractionResultMutation();
  const [updateResult] = useUpdateExtractionResultMutation();
  const [createResult] = useCreateExtractionResultMutation();
  const [applyExtraction, { isLoading: isApplying }] = useApplyExtractionMutation();

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const { data: docSections = [] } = useListDocumentSectionsForPropertyQuery(propertyId ?? 0, {
    skip: !propertyId,
  });
  const { data: catalogItems = [] } = useListPropertyItemsForPropertyQuery(propertyId ?? 0, {
    skip: !propertyId,
  });
  const { data: revClasses = [] } = useListSectionRevClassesForPropertyQuery(propertyId ?? 0, {
    skip: !propertyId,
  });
  const { data: portalConfig } = useGetPropertyCatalogConfigQuery(propertyId ?? 0, { skip: !propertyId });
  const portalMaps = useMemo(
    () =>
      portalConfig
        ? buildCatalogPortalConfigMaps(portalConfig.sections, portalConfig.items)
        : undefined,
    [portalConfig],
  );

  const sourceFileUrl = useMemo(() => {
    if (!sessionToken || !jobId) return null;
    // Same-origin /api path (Vite proxy) — PDF is fetched as blob to avoid X-Frame-Options: DENY on iframe src.
    return `/api/booking-events/portal/${encodeURIComponent(sessionToken)}/extract/${jobId}/source-file`;
  }, [sessionToken, jobId]);

  const catalogSections = useMemo(() => {
    if (!propertyId) return null;
    const buckets = getEnabledSectionBuckets(propertyId, docSections, catalogItems, revClasses, undefined, {
      sectionConfigs: portalConfig?.sections,
      audience: 'staff',
      portalMaps,
    });
    if (buckets.length === 0) return null;
    return buckets.map((b) => b.sectionName);
  }, [propertyId, docSections, catalogItems, revClasses, portalConfig?.sections, portalMaps]);

  const sections = useMemo(() => {
    if (catalogSections && catalogSections.length > 0) return catalogSections;
    const s = new Set<string>();
    for (const r of displayResults) {
      const sec = (targetSectionByResult.get(r.id) || r.target_beo_section || r.beo_section || 'Other').trim() || 'Other';
      s.add(sec);
    }
    return [...s].sort();
  }, [catalogSections, displayResults, targetSectionByResult]);

  const activeEvent = events.find((e) => e.id === activeEventId) ?? null;

  const approvedCountBySection = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of displayResults) {
      if (approvalState.get(r.id) !== true || rejectedIds.has(r.id)) continue;
      const sec = targetSectionByResult.get(r.id) || r.target_beo_section || r.beo_section || 'Other';
      counts.set(sec, (counts.get(sec) ?? 0) + 1);
    }
    return counts;
  }, [displayResults, approvalState, rejectedIds, targetSectionByResult]);

  const approvedCount = useMemo(() => {
    let n = 0;
    for (const r of displayResults) {
      if (approvalState.get(r.id) === true && !rejectedIds.has(r.id)) n += 1;
    }
    return n;
  }, [displayResults, approvalState, rejectedIds]);

  const buildApproveBody = useCallback(
    (id: number) => {
      const edit = edits.get(id);
      const r = displayResults.find((x) => x.id === id);
      if (!edit || !r) return {};
      const qty = edit.extracted_quantity.trim() ? parseFloat(edit.extracted_quantity) : undefined;
      const price = edit.extracted_unit_price.trim() ? parseFloat(edit.extracted_unit_price) : undefined;
      return {
        extracted_quantity: qty,
        extracted_unit_price: price,
        target_beo_section: targetSectionByResult.get(id) || r.target_beo_section || undefined,
        target_event_id: activeEventId ?? r.event_id ?? undefined,
      };
    },
    [edits, displayResults, targetSectionByResult, activeEventId],
  );

  const handleApprove = useCallback(
    async (id: number) => {
      setApprovalState((prev) => new Map(prev).set(id, true));
      setRejectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      try {
        await approveResult({
          sessionToken,
          jobId,
          resultId: id,
          body: buildApproveBody(id),
        }).unwrap();
      } catch {
        /* local state still reflects intent; apply re-reads DB */
      }
    },
    [approveResult, sessionToken, jobId, buildApproveBody],
  );

  const handleReject = useCallback(
    async (id: number) => {
      setRejectedIds((prev) => new Set(prev).add(id));
      setApprovalState((prev) => {
        const next = new Map(prev);
        next.delete(id);
        return next;
      });
      try {
        await rejectResult({ sessionToken, jobId, resultId: id }).unwrap();
      } catch {
        /* ignore */
      }
    },
    [rejectResult, sessionToken, jobId],
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.type === 'source-line' && typeof data.text === 'string') {
      setActiveDrag({ type: 'source-line', text: data.text });
      return;
    }
    if (data?.resultId != null) {
      const r = displayResults.find((x) => x.id === data.resultId);
      setActiveDrag({ type: 'result', itemName: r?.item_name ?? 'Item' });
    }
  }, [displayResults]);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      setActiveDrag(null);
      const sectionName = event.over?.data.current?.sectionName as string | undefined;
      if (!sectionName) return;

      const dragType = event.active.data.current?.type as string | undefined;
      const resultId = event.active.data.current?.resultId as number | undefined;

      if (dragType === 'source-line') {
        const text = (event.active.data.current?.text as string | undefined)?.trim();
        if (!text) return;
        try {
          const created = await createResult({
            sessionToken,
            jobId,
            body: {
              item_name: text,
              beo_section: sectionName,
              match_status: 'REVIEW',
              snippet: text.slice(0, 120),
            },
          }).unwrap();
          setLocalResults((prev) => [...prev, created]);
          setEdits((prev) =>
            new Map(prev).set(created.id, {
              item_name: created.item_name,
              extracted_quantity: '',
              extracted_unit_price: '',
            }),
          );
          setTargetSectionByResult((prev) => new Map(prev).set(created.id, sectionName));
        } catch (err) {
          notifyError(apiErrorMessage(err, 'Could not add item from source line'));
        }
        return;
      }

      if (resultId != null) {
        setTargetSectionByResult((prev) => new Map(prev).set(resultId, sectionName));
        try {
          await updateResult({
            sessionToken,
            jobId,
            resultId,
            body: { target_beo_section: sectionName },
          }).unwrap();
        } catch (err) {
          setTargetSectionByResult((prev) => {
            const next = new Map(prev);
            next.delete(resultId);
            return next;
          });
          notifyError(apiErrorMessage(err, 'Could not move item to section'));
        }
      }
    },
    [createResult, updateResult, sessionToken, jobId],
  );

  const handleApply = useCallback(async () => {
    for (const r of displayResults) {
      if (approvalState.get(r.id) === true && !rejectedIds.has(r.id)) {
        try {
          await approveResult({
            sessionToken,
            jobId,
            resultId: r.id,
            body: buildApproveBody(r.id),
          }).unwrap();
        } catch {
          /* continue */
        }
      }
    }
    try {
      await applyExtraction({
        sessionToken,
        jobId,
        eventId: events[0]?.id ?? 0,
        acceptedResultIds: [],
      }).unwrap();
    } catch {
      /* show either way */
    }
    onApplyDone();
  }, [
    displayResults,
    approvalState,
    rejectedIds,
    approveResult,
    sessionToken,
    jobId,
    buildApproveBody,
    applyExtraction,
    events,
    onApplyDone,
  ]);

  const handleRejectAllRemaining = useCallback(async () => {
    for (const r of displayResults) {
      if (approvalState.get(r.id) !== true && !rejectedIds.has(r.id)) {
        await handleReject(r.id);
      }
    }
  }, [displayResults, approvalState, rejectedIds, handleReject]);

  const bulkApproveIds = useCallback(
    async (ids: number[]) => {
      if (ids.length === 0) return;
      setApprovalState((prev) => {
        const next = new Map(prev);
        for (const id of ids) next.set(id, true);
        return next;
      });
      setRejectedIds((prev) => {
        const next = new Set(prev);
        for (const id of ids) next.delete(id);
        return next;
      });
      try {
        await bulkApprove({ sessionToken, jobId, resultIds: ids }).unwrap();
      } catch {
        /* local state still reflects intent */
      }
    },
    [bulkApprove, sessionToken, jobId],
  );

  const handleApproveAll = useCallback(async () => {
    const unapproved = displayResults.filter(
      (r) => !rejectedIds.has(r.id) && approvalState.get(r.id) !== true,
    );
    await bulkApproveIds(unapproved.map((r) => r.id));
  }, [displayResults, rejectedIds, approvalState, bulkApproveIds]);

  const handleApproveSection = useCallback(
    async (sectionName: string) => {
      const sectionResults = displayResults.filter((r) => {
        const sec =
          (targetSectionByResult.get(r.id) || r.target_beo_section || r.beo_section || 'Other').trim() || 'Other';
        return sec === sectionName && !rejectedIds.has(r.id) && approvalState.get(r.id) !== true;
      });
      await bulkApproveIds(sectionResults.map((r) => r.id));
    },
    [displayResults, targetSectionByResult, rejectedIds, approvalState, bulkApproveIds],
  );

  if (showMapper && hasEventGaps) {
    return (
      <ExtractionEventMapper
        sessionToken={sessionToken}
        jobId={jobId}
        events={events}
        mapping={eventMapping}
        onContinue={() => setShowMapper(false)}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 6,
          flexWrap: 'wrap',
          gap: 6,
          flexShrink: 0,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Review extracted items</h2>
        <span style={{ fontSize: 11, color: 'var(--admin-muted)' }}>
          {approvedCount} of {displayResults.length} approved
        </span>
      </div>

      {events.length > 1 ? (
        <div style={{ display: 'flex', gap: 4, marginBottom: 6, flexWrap: 'wrap', flexShrink: 0 }}>
          {events.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => setActiveEventId(ev.id)}
              style={{
                padding: '4px 8px',
                borderRadius: 4,
                border: '1px solid var(--admin-border)',
                background: activeEventId === ev.id ? 'var(--accent-blue)' : 'var(--admin-bg)',
                color: activeEventId === ev.id ? '#fff' : 'var(--admin-text)',
                font: '500 11px/1 var(--font-sans)',
                cursor: 'pointer',
              }}
            >
              {ev.event_name}
            </button>
          ))}
        </div>
      ) : null}

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={(e) => void handleDragEnd(e)}
      >
        <div
          style={{
            display: 'flex',
            flex: 1,
            minHeight: 0,
            border: '1px solid var(--admin-border)',
            borderRadius: 6,
            overflow: 'hidden',
            background: 'var(--admin-surface)',
          }}
        >
          <ExtractionSourcePanel
            sourceText={sourceDocumentText ?? ''}
            highlightSnippet={highlightSnippet}
            sourceFileUrl={sourceFileUrl}
            originalFileName={originalFileName}
          />
          <ExtractionMappingPanel
            event={activeEvent}
            sections={sections}
            approvedCountBySection={approvedCountBySection}
            onDropSection={() => {}}
          />
          <ExtractionItemsPanel
            results={displayResults}
            activeEventId={activeEventId}
            approvalState={approvalState}
            rejectedIds={rejectedIds}
            edits={edits}
            targetSectionByResult={targetSectionByResult}
            onEditChange={(id, patch) => {
              setEdits((prev) => {
                const cur = prev.get(id) ?? {
                  item_name: '',
                  extracted_quantity: '',
                  extracted_unit_price: '',
                };
                return new Map(prev).set(id, { ...cur, ...patch });
              });
            }}
            onApprove={(id) => void handleApprove(id)}
            onReject={(id) => void handleReject(id)}
            onHoverResult={setHighlightSnippet}
            onApproveSection={(sectionName) => void handleApproveSection(sectionName)}
          />
        </div>
        <DragOverlay dropAnimation={null}>
          {activeDrag?.type === 'source-line' ? (
            <div
              style={{
                maxWidth: 280,
                padding: '6px 10px',
                borderRadius: 6,
                border: '1px solid var(--accent-blue)',
                background: 'var(--admin-surface)',
                boxShadow: '0 8px 24px rgba(0,0,0,.2)',
                font: '400 11px/1.35 var(--font-mono)',
                color: 'var(--admin-text)',
              }}
            >
              {activeDrag.text.length > 60 ? `${activeDrag.text.slice(0, 60)}…` : activeDrag.text}
            </div>
          ) : activeDrag?.type === 'result' ? (
            <div
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                border: '1px solid var(--accent-blue)',
                background: 'var(--admin-surface)',
                boxShadow: '0 8px 24px rgba(0,0,0,.2)',
                font: '500 12px/1 var(--font-sans)',
                color: 'var(--admin-text)',
              }}
            >
              {activeDrag.itemName}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <div
        style={{
          display: 'flex',
          gap: 6,
          marginTop: 6,
          justifyContent: 'flex-end',
          flexWrap: 'wrap',
          flexShrink: 0,
        }}
      >
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '6px 12px',
              borderRadius: 6,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              font: '500 11px/1 var(--font-sans)',
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => void handleRejectAllRemaining()}
          style={{
            padding: '6px 12px',
            borderRadius: 6,
            border: '1px solid var(--admin-border)',
            background: 'var(--admin-bg)',
            font: '500 11px/1 var(--font-sans)',
            cursor: 'pointer',
          }}
        >
          Reject all remaining
        </button>
        <button
          type="button"
          onClick={() => void handleApproveAll()}
          style={{
            padding: '6px 14px',
            borderRadius: 6,
            border: '1px solid var(--accent-blue)',
            background: 'transparent',
            color: 'var(--accent-blue)',
            font: '500 11px/1 var(--font-sans)',
            cursor: 'pointer',
          }}
        >
          Approve all remaining
        </button>
        <button
          type="button"
          disabled={approvedCount === 0 || isApplying}
          onClick={() => void handleApply()}
          style={{
            padding: '6px 14px',
            borderRadius: 6,
            border: 'none',
            background: approvedCount > 0 ? 'var(--accent-blue)' : 'var(--admin-border)',
            color: '#fff',
            font: '500 11px/1 var(--font-sans)',
            cursor: approvedCount > 0 ? 'pointer' : 'not-allowed',
          }}
        >
          {isApplying ? 'Applying…' : `Apply ${approvedCount} approved item${approvedCount === 1 ? '' : 's'}`}
        </button>
      </div>
    </div>
  );
};

export default ExtractionThreePanelView;
