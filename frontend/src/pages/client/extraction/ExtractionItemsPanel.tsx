import React, { useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { ExtractionResult } from '@/types/bookingMirror';
import ExtractionResultRow, { type ResultEditState } from './ExtractionResultRow';

function SectionHeaderDropZone({
  sectionName,
  count,
  onApproveSection,
}: {
  sectionName: string;
  count: number;
  onApproveSection?: (sectionName: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `items-section-${sectionName}`,
    data: { sectionName },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        padding: '4px 8px',
        background: isOver ? 'rgba(74, 158, 255, 0.1)' : 'var(--admin-bg)',
        font: '600 10px/1 var(--font-mono)',
        textTransform: 'uppercase',
        letterSpacing: '.08em',
        color: 'var(--admin-muted)',
        borderBottom: isOver ? '1px dashed var(--accent-blue)' : '1px solid transparent',
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span>
          {sectionName} ({count})
        </span>
        {onApproveSection ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onApproveSection(sectionName);
            }}
            style={{
              padding: '2px 6px',
              borderRadius: 4,
              border: '1px solid var(--accent-blue)',
              background: 'transparent',
              color: 'var(--accent-blue)',
              font: '500 9px/1 var(--font-sans)',
              cursor: 'pointer',
            }}
          >
            Approve section
          </button>
        ) : null}
        {isOver ? (
          <span style={{ fontWeight: 500, color: 'var(--accent-blue)' }}>Drop here</span>
        ) : null}
      </span>
    </div>
  );
}

type Props = {
  results: ExtractionResult[];
  activeEventId: number | null;
  approvalState: Map<number, boolean>;
  rejectedIds: Set<number>;
  edits: Map<number, ResultEditState>;
  targetSectionByResult?: Map<number, string>;
  onEditChange: (id: number, patch: Partial<ResultEditState>) => void;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onHoverResult: (snippet: string | null) => void;
  onApproveSection?: (sectionName: string) => void;
};

const ExtractionItemsPanel: React.FC<Props> = ({
  results,
  activeEventId,
  approvalState,
  rejectedIds,
  edits,
  targetSectionByResult,
  onEditChange,
  onApprove,
  onReject,
  onHoverResult,
  onApproveSection,
}) => {
  const filtered = useMemo(() => {
    if (activeEventId == null) return results;
    return results.filter((r) => (r.event_id ?? null) === activeEventId || r.target_event_id === activeEventId);
  }, [results, activeEventId]);

  const bySection = useMemo(() => {
    const map = new Map<string, ExtractionResult[]>();
    for (const r of filtered) {
      if (rejectedIds.has(r.id)) continue;
      const sec =
        (targetSectionByResult?.get(r.id) || r.target_beo_section || r.beo_section || 'Other').trim() || 'Other';
      const list = map.get(sec) ?? [];
      list.push(r);
      map.set(sec, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [filtered, rejectedIds, targetSectionByResult]);

  return (
    <div
      style={{
        flex: '1 1 35%',
        minWidth: 240,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
      }}
    >
      <div
        style={{
          padding: '5px 8px',
          font: '600 10px/1 var(--font-mono)',
          textTransform: 'uppercase',
          letterSpacing: '.1em',
          color: 'var(--admin-muted)',
          borderBottom: '1px solid var(--admin-border)',
        }}
      >
        Extracted items
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {bySection.length === 0 ? (
          <div style={{ padding: 10, fontSize: 12, color: 'var(--admin-muted)' }}>No items for this event.</div>
        ) : (
          bySection.map(([section, items]) => (
            <div key={section}>
              <SectionHeaderDropZone
                sectionName={section}
                count={items.length}
                onApproveSection={onApproveSection}
              />
              {items.map((r) => {
                const edit = edits.get(r.id) ?? {
                  item_name: r.item_name,
                  extracted_quantity: r.extracted_quantity != null ? String(r.extracted_quantity) : '',
                  extracted_unit_price: r.extracted_unit_price != null ? String(r.extracted_unit_price) : '',
                };
                return (
                  <ExtractionResultRow
                    key={r.id}
                    result={r}
                    approved={approvalState.get(r.id) === true}
                    rejected={rejectedIds.has(r.id)}
                    edit={edit}
                    onEditChange={(patch) => onEditChange(r.id, patch)}
                    onApprove={() => onApprove(r.id)}
                    onReject={() => onReject(r.id)}
                    onHover={() => onHoverResult(r.snippet)}
                  />
                );
              })}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ExtractionItemsPanel;
