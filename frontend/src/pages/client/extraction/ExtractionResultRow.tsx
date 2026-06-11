import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { GripVertical, X } from 'lucide-react';
import { ConfBadge } from '@/components/portal/PortalShell';
import type { ExtractionResult } from '@/types/bookingMirror';

const BADGE_MAP: Record<string, string> = {
  MATCHED: 'high',
  REVIEW: 'low',
  NOT_AVAILABLE: 'manual',
};

export type ResultEditState = {
  item_name: string;
  extracted_quantity: string;
  extracted_unit_price: string;
};

type Props = {
  result: ExtractionResult;
  approved: boolean;
  rejected: boolean;
  edit: ResultEditState;
  onEditChange: (patch: Partial<ResultEditState>) => void;
  onApprove: () => void;
  onReject: () => void;
  onHover: () => void;
};

const ExtractionResultRow: React.FC<Props> = ({
  result,
  approved,
  rejected,
  edit,
  onEditChange,
  onApprove,
  onReject,
  onHover,
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `result-${result.id}`,
    data: { type: 'result', resultId: result.id },
  });

  if (rejected) return null;

  return (
    <div
      ref={setNodeRef}
      onMouseEnter={onHover}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 6,
        padding: '6px 8px',
        borderBottom: '1px solid var(--admin-border)',
        background: approved ? 'rgba(74, 158, 255, 0.06)' : isDragging ? 'var(--admin-surface)' : 'transparent',
        opacity: isDragging ? 0.6 : 1,
      }}
    >
      <button
        type="button"
        aria-label="Drag to reassign section"
        {...listeners}
        {...attributes}
        style={{
          border: 'none',
          background: 'none',
          cursor: 'grab',
          padding: 2,
          color: 'var(--admin-muted)',
          flexShrink: 0,
        }}
      >
        <GripVertical size={14} />
      </button>
      <input
        type="checkbox"
        checked={approved}
        onChange={() => (approved ? onReject() : onApprove())}
        aria-label={`Approve ${result.item_name}`}
        style={{ marginTop: 4, flexShrink: 0 }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <input
          type="text"
          value={edit.item_name}
          onChange={(e) => onEditChange({ item_name: e.target.value })}
          style={{
            width: '100%',
            font: '500 12px/1.3 var(--font-sans)',
            border: '1px solid var(--admin-border)',
            borderRadius: 4,
            padding: '3px 5px',
            marginBottom: 2,
          }}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <input
            type="number"
            placeholder="Qty"
            value={edit.extracted_quantity}
            onChange={(e) => onEditChange({ extracted_quantity: e.target.value })}
            style={{
              width: 72,
              font: '400 11px/1 var(--font-sans)',
              border: '1px solid var(--admin-border)',
              borderRadius: 4,
              padding: '3px 5px',
            }}
          />
          <input
            type="number"
            placeholder="Price"
            value={edit.extracted_unit_price}
            onChange={(e) => onEditChange({ extracted_unit_price: e.target.value })}
            style={{
              width: 88,
              font: '400 11px/1 var(--font-sans)',
              border: '1px solid var(--admin-border)',
              borderRadius: 4,
              padding: '3px 5px',
            }}
          />
          <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-muted)', alignSelf: 'center' }}>
            {Math.round(result.confidence * 100)}%
          </span>
        </div>
        {result.snippet ? (
          <div style={{ fontSize: 10, color: 'var(--admin-dim)', marginTop: 4, lineHeight: 1.3 }}>{result.snippet}</div>
        ) : null}
      </div>
      <ConfBadge level={BADGE_MAP[result.match_status] || 'manual'} />
      <button
        type="button"
        aria-label="Reject"
        onClick={onReject}
        style={{
          border: 'none',
          background: 'none',
          cursor: 'pointer',
          color: 'var(--admin-muted)',
          padding: 2,
        }}
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default ExtractionResultRow;
