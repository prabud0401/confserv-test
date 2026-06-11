import React from 'react';
import { Pencil, RotateCcw } from 'lucide-react';
import type { EventItemChangelogEntry } from '@/types/bookingMirror';
import { formatUSDateTime } from '@/lib/dateFormat';
import { EVENT_ITEM_FIELD_LABELS } from '@/lib/eventLineItemCatalog';
import {
  CHANGELOG_SOURCE_LABELS,
  isRejectMarker,
  isUnreviewedEntryForReviewer,
  reviewerForEntry,
  type Reviewer,
} from '@/lib/fieldChangeReview';

const btnPrimary: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  padding: '4px 8px',
  borderRadius: 4,
  border: 'none',
  background: '#059669',
  cursor: 'pointer',
  font: '600 10px/1 var(--font-sans)',
  color: '#fff',
};

const btnDanger: React.CSSProperties = {
  ...btnPrimary,
  background: '#be123c',
};

const btnSecondary: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  padding: '4px 8px',
  borderRadius: 4,
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-surface)',
  cursor: 'pointer',
  font: '500 10px/1 var(--font-sans)',
  color: 'var(--admin-text)',
};

type Props = {
  entry: EventItemChangelogEntry;
  itemChangelog: EventItemChangelogEntry[];
  reviewer: Reviewer;
  onRestore?: (entry: EventItemChangelogEntry) => void;
  onApprove?: (entry: EventItemChangelogEntry) => void;
  onReject?: (entry: EventItemChangelogEntry) => void;
  onEdit?: (itemId: number, fieldKey: string) => void;
  showReviewActions?: boolean;
};

const FieldChangeReviewRow: React.FC<Props> = ({
  entry,
  itemChangelog,
  reviewer,
  onRestore,
  onApprove,
  onReject,
  onEdit,
  showReviewActions = true,
}) => {
  const fieldLabel = EVENT_ITEM_FIELD_LABELS[entry.field_name] ?? entry.field_name;
  const isClientChange = entry.changed_by === 'client';
  const isRejected = isRejectMarker(entry.changed_by);
  const needsReview = isUnreviewedEntryForReviewer(entry, itemChangelog, reviewer);
  const canReviewThisEntry = reviewerForEntry(entry) === reviewer;

  return (
    <div
      style={{
        padding: '8px 10px',
        borderBottom: '1px solid var(--admin-border)',
        background: needsReview
          ? 'rgba(194,65,12,.06)'
          : isRejected
            ? 'rgba(190,18,60,.06)'
            : 'var(--admin-bg)',
        borderLeft: needsReview
          ? '3px solid #c2410c'
          : isRejected
            ? '3px solid #be123c'
            : '3px solid transparent',
      }}
    >
      <div
        style={{
          font: '600 9px/1 var(--font-mono)',
          letterSpacing: '.04em',
          textTransform: 'uppercase',
          color: 'var(--admin-dim)',
          marginBottom: 4,
        }}
      >
        {fieldLabel}
      </div>
      <div style={{ font: '400 11px/1.4 var(--font-mono)', color: 'var(--admin-text)' }}>
        {entry.old_value == null
          ? entry.new_value ?? '—'
          : `${entry.old_value} → ${entry.new_value ?? '—'}`}
      </div>
      <div style={{ font: '400 10px/1.3 var(--font-sans)', color: 'var(--admin-muted)', marginTop: 4 }}>
        <span
          style={{
            color: isClientChange ? '#c2410c' : isRejected ? '#be123c' : 'inherit',
            fontWeight: isClientChange || isRejected ? 600 : 400,
          }}
        >
          {CHANGELOG_SOURCE_LABELS[entry.changed_by] || entry.changed_by}
        </span>
        {' · '}
        {formatUSDateTime(entry.changed_at)}
        {entry.changed_by_name ? ` · ${entry.changed_by_name}` : ''}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
        {showReviewActions && needsReview && canReviewThisEntry && onApprove ? (
          <button type="button" onClick={() => onApprove(entry)} style={btnPrimary}>
            Approve
          </button>
        ) : null}
        {showReviewActions && needsReview && canReviewThisEntry && onReject ? (
          <button type="button" onClick={() => onReject(entry)} style={btnDanger}>
            Reject
          </button>
        ) : null}
        {showReviewActions && needsReview && canReviewThisEntry && onEdit ? (
          <button type="button" onClick={() => onEdit(entry.event_item_id, entry.field_name)} style={btnSecondary}>
            <Pencil size={10} />
            Edit
          </button>
        ) : null}
        {entry.old_value != null && onRestore ? (
          <button
            type="button"
            onClick={() => onRestore(entry)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: 0,
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              font: '500 10px/1 var(--font-sans)',
              color: 'var(--accent-blue)',
            }}
          >
            <RotateCcw size={10} />
            Restore {entry.old_value}
          </button>
        ) : null}
      </div>
    </div>
  );
};

export default FieldChangeReviewRow;
