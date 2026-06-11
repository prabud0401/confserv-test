import React, { useEffect, useMemo, useRef, useState } from 'react';
import { History, RotateCcw } from 'lucide-react';
import { formatUSDateTime } from '@/lib/dateFormat';
import { EVENT_ITEM_FIELD_LABELS } from '@/lib/eventLineItemCatalog';
import type { EventItemChangelogEntry } from '@/types/bookingMirror';

const SOURCE_LABELS: Record<string, string> = {
  delphi: 'Delphi',
  ai: 'AI',
  manual: 'Manual',
  review: 'Review',
  client: 'Client',
  reject: 'Rejected',
  client_reject: 'Rejected',
  admin_approve: 'Admin approved',
  client_approve: 'Client approved',
  admin: 'Admin',
};

export type ChangelogHistoryButtonProps = {
  title: string;
  entries: EventItemChangelogEntry[];
  isLoading?: boolean;
  fieldKey?: string;
  showItemName?: boolean;
  showFieldName?: boolean;
  iconSize?: number;
  ariaLabel?: string;
  onRestore?: (entry: EventItemChangelogEntry) => void;
  /** When set, opens inline history panel instead of a popup. */
  onOpenInPanel?: () => void;
};

const ChangelogHistoryButton: React.FC<ChangelogHistoryButtonProps> = ({
  title,
  entries,
  isLoading,
  fieldKey,
  showItemName = false,
  showFieldName = false,
  iconSize = 12,
  ariaLabel,
  onRestore,
  onOpenInPanel,
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () => (fieldKey ? entries.filter((e) => e.field_name === fieldKey) : entries),
    [entries, fieldKey],
  );
  const latest = filtered[0];
  const hasHistory = filtered.length > 0;

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const fieldLabel = (key: string) => EVENT_ITEM_FIELD_LABELS[key] ?? key;

  return (
    <div ref={wrapRef} style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (onOpenInPanel) {
            onOpenInPanel();
            return;
          }
          setOpen((v) => !v);
        }}
        aria-label={ariaLabel ?? `History for ${title}`}
        aria-expanded={open}
        title={hasHistory ? `${filtered.length} change${filtered.length === 1 ? '' : 's'}` : 'No changes yet'}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 2,
          color: hasHistory ? 'var(--accent-blue)' : 'var(--admin-muted)',
          opacity: hasHistory ? 1 : 0.45,
          borderRadius: 4,
          display: 'inline-flex',
          alignItems: 'center',
        }}
      >
        <History size={iconSize} />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label={`${title} change history`}
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            zIndex: 900,
            marginTop: 4,
            minWidth: 280,
            maxWidth: 360,
            maxHeight: 320,
            overflowY: 'auto',
            padding: '10px 12px',
            background: 'var(--admin-surface)',
            border: '1px solid var(--admin-border)',
            borderRadius: 8,
            boxShadow: '0 4px 16px rgba(0,0,0,.12)',
          }}
        >
          <div
            style={{
              font: '600 10px/1 var(--font-mono)',
              letterSpacing: '.06em',
              textTransform: 'uppercase',
              color: 'var(--admin-muted)',
              marginBottom: 8,
            }}
          >
            {title}
          </div>
          {isLoading ? (
            <div style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
              Loading…
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ font: '400 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>
              No changes recorded
            </div>
          ) : (
            <>
              {latest && onRestore && latest.old_value != null ? (
                <button
                  type="button"
                  onClick={() => {
                    onRestore(latest);
                    setOpen(false);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    marginBottom: 8,
                    padding: '5px 8px',
                    borderRadius: 6,
                    border: '1px solid var(--admin-border)',
                    background: 'var(--admin-bg)',
                    cursor: 'pointer',
                    font: '500 11px/1 var(--font-sans)',
                    color: 'var(--accent-blue)',
                  }}
                >
                  <RotateCcw size={11} />
                  Revert latest change
                </button>
              ) : null}
              {filtered.map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    padding: '7px 0',
                    borderBottom: '1px solid var(--admin-border)',
                    font: '400 10px/1.4 var(--font-mono)',
                  }}
                >
                  <div style={{ color: 'var(--admin-muted)', marginBottom: 2 }}>
                    {SOURCE_LABELS[entry.changed_by] || entry.changed_by}
                    {' · '}
                    {formatUSDateTime(entry.changed_at)}
                  </div>
                  {showItemName && entry.item_name ? (
                    <div
                      style={{
                        font: '500 11px/1.3 var(--font-sans)',
                        color: 'var(--admin-text)',
                        marginBottom: 2,
                      }}
                    >
                      {entry.item_name}
                    </div>
                  ) : null}
                  {showFieldName ? (
                    <div
                      style={{
                        font: '600 9px/1 var(--font-mono)',
                        letterSpacing: '.04em',
                        textTransform: 'uppercase',
                        color: 'var(--admin-dim)',
                        marginBottom: 2,
                      }}
                    >
                      {fieldLabel(entry.field_name)}
                    </div>
                  ) : null}
                  <div style={{ color: 'var(--admin-text)' }}>
                    {entry.old_value == null
                      ? entry.new_value ?? '—'
                      : `${entry.old_value} → ${entry.new_value ?? '—'}`}
                  </div>
                  {entry.changed_by_name ? (
                    <div style={{ color: 'var(--admin-dim)', marginTop: 2 }}>
                      {entry.changed_by_name}
                    </div>
                  ) : null}
                  {onRestore && entry.old_value != null ? (
                    <button
                      type="button"
                      onClick={() => {
                        onRestore(entry);
                        setOpen(false);
                      }}
                      style={{
                        marginTop: 4,
                        padding: 0,
                        border: 'none',
                        background: 'none',
                        cursor: 'pointer',
                        font: '500 10px/1 var(--font-sans)',
                        color: 'var(--accent-blue)',
                      }}
                    >
                      Restore {entry.old_value}
                    </button>
                  ) : null}
                </div>
              ))}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default ChangelogHistoryButton;
