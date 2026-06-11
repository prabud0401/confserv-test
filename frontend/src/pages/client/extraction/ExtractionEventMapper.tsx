import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { BookingEventRow } from '@/types/bookingMirror';
import type { EventMappingStatusResponse } from '@/types/bookingMirror';
import {
  useUpdateExtractionEventMappingMutation,
} from '@/services/bookingEventsApi';
import { apiErrorMessage, notifyError } from '@/lib/notify';

type MappingRow = {
  event_name_in_doc: string;
  event_id: number | null;
  confidence: number;
  isDocOnly?: boolean;
};

type Props = {
  sessionToken: string;
  jobId: number;
  events: BookingEventRow[];
  mapping: EventMappingStatusResponse | undefined;
  onContinue: () => void;
};

function confidencePct(confidence: number): string {
  if (!confidence || confidence <= 0) return '—';
  return `${Math.round(Math.min(1, confidence) * 100)}%`;
}

const ExtractionEventMapper: React.FC<Props> = ({
  sessionToken,
  jobId,
  events,
  mapping,
  onContinue,
}) => {
  const [rows, setRows] = useState<MappingRow[]>([]);
  const [updateMapping, { isLoading: isSaving }] = useUpdateExtractionEventMappingMutation();

  useEffect(() => {
    if (!mapping) return;
    const initial: MappingRow[] = (mapping.mappings ?? []).map((m) => ({
      event_name_in_doc: m.event_name_in_doc || '(unnamed)',
      event_id: m.event_id,
      confidence: m.confidence ?? 0,
    }));
    for (const d of mapping.doc_only_events ?? []) {
      const name = String((d as { name?: string }).name ?? 'Extra block');
      if (!initial.some((r) => r.event_name_in_doc.toLowerCase() === name.toLowerCase())) {
        initial.push({
          event_name_in_doc: name,
          event_id: null,
          confidence: 0,
          isDocOnly: true,
        });
      }
    }
    setRows(initial);
  }, [mapping]);

  const assignedIds = useMemo(
    () => new Set(rows.map((r) => r.event_id).filter((id): id is number => id != null)),
    [rows],
  );

  const unmappedDelphi = useMemo(
    () => events.filter((ev) => !assignedIds.has(ev.id)),
    [events, assignedIds],
  );

  const setRowEventId = useCallback((index: number, eventId: number | null) => {
    setRows((prev) => {
      const next = [...prev];
      const row = { ...next[index], event_id: eventId };
      if (eventId != null && row.confidence <= 0) row.confidence = 0.85;
      next[index] = row;
      return next;
    });
  }, []);

  const handleContinue = useCallback(async () => {
    const mappings = rows.map((r) => ({
      event_id: r.event_id,
      event_name_in_doc: r.event_name_in_doc,
      confidence: r.confidence,
    }));
    const docOnly = rows
      .filter((r) => r.isDocOnly && r.event_id == null)
      .map((r) => ({ name: r.event_name_in_doc, excerpt: r.event_name_in_doc }));
    const unmappedIds = events
      .filter((ev) => !rows.some((r) => r.event_id === ev.id))
      .map((ev) => ev.id);

    try {
      await updateMapping({
        sessionToken,
        jobId,
        body: {
          mappings,
          doc_only_events: docOnly,
          unmapped_delphi_event_ids: unmappedIds,
        },
      }).unwrap();
      onContinue();
    } catch (err: unknown) {
      notifyError(apiErrorMessage(err, 'Could not save event mapping.'));
    }
  }, [rows, events, sessionToken, jobId, updateMapping, onContinue]);

  const selectStyle: React.CSSProperties = {
    width: '100%',
    font: '500 12px/1.3 var(--font-sans)',
    border: '1px solid var(--admin-border)',
    borderRadius: 4,
    padding: '4px 6px',
    background: 'var(--admin-bg)',
    color: 'var(--admin-text)',
  };

  return (
    <div style={{ padding: '8px 0 16px', display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
      <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 600 }}>Review event mapping</h3>
      <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--admin-muted)' }}>
        Match document events to Delphi events before reviewing line items. Adjust any incorrect pairs.
      </p>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          border: '1px solid var(--admin-border)',
          borderRadius: 8,
          background: 'var(--admin-surface)',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 24px 1fr 72px',
            gap: 8,
            padding: '10px 12px',
            borderBottom: '1px solid var(--admin-border)',
            font: '600 10px/1 var(--font-mono)',
            textTransform: 'uppercase',
            letterSpacing: '.08em',
            color: 'var(--admin-muted)',
            position: 'sticky',
            top: 0,
            background: 'var(--admin-surface)',
            zIndex: 1,
          }}
        >
          <span>Document event</span>
          <span />
          <span>Delphi event</span>
          <span style={{ textAlign: 'right' }}>Match</span>
        </div>

        {rows.map((row, i) => (
          <div
            key={`${row.event_name_in_doc}-${i}`}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 24px 1fr 72px',
              gap: 8,
              padding: '8px 12px',
              borderBottom: '1px solid var(--admin-border)',
              alignItems: 'center',
              background: row.isDocOnly && row.event_id == null ? 'rgba(180, 83, 9, 0.06)' : undefined,
            }}
          >
            <span style={{ fontSize: 12, color: row.isDocOnly ? '#b45309' : 'var(--admin-text)' }}>
              {row.isDocOnly && row.event_id == null ? 'Unmapped: ' : ''}
              {row.event_name_in_doc}
            </span>
            <ArrowRight size={14} color="var(--admin-muted)" style={{ justifySelf: 'center' }} />
            <select
              value={row.event_id ?? ''}
              onChange={(e) => {
                const v = e.target.value;
                setRowEventId(i, v === '' ? null : Number(v));
              }}
              style={selectStyle}
              aria-label={`Delphi event for ${row.event_name_in_doc}`}
            >
              <option value="">— Select Delphi event —</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id} disabled={assignedIds.has(ev.id) && row.event_id !== ev.id}>
                  {ev.event_name}
                </option>
              ))}
            </select>
            <span
              style={{
                font: '500 10px/1 var(--font-mono)',
                textAlign: 'right',
                color: row.confidence >= 0.8 ? '#15803d' : 'var(--admin-muted)',
              }}
            >
              {confidencePct(row.confidence)}
            </span>
          </div>
        ))}

        {unmappedDelphi.map((ev) => (
          <div
            key={`unmapped-${ev.id}`}
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 24px 1fr 72px',
              gap: 8,
              padding: '8px 12px',
              borderBottom: '1px solid var(--admin-border)',
              alignItems: 'center',
              background: 'rgba(100, 116, 139, 0.06)',
            }}
          >
            <span style={{ fontSize: 11, color: 'var(--admin-muted)', fontStyle: 'italic' }}>
              No document match
            </span>
            <span />
            <span style={{ fontSize: 12, color: 'var(--admin-muted)' }}>{ev.event_name}</span>
            <span style={{ font: '500 10px/1 var(--font-mono)', textAlign: 'right', color: 'var(--admin-dim)' }}>
              —
            </span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}>
        <button
          type="button"
          onClick={() => void handleContinue()}
          disabled={isSaving}
          style={{
            padding: '8px 16px',
            borderRadius: 6,
            border: 'none',
            background: 'var(--accent-blue)',
            color: '#fff',
            font: '500 12px/1 var(--font-sans)',
            cursor: isSaving ? 'wait' : 'pointer',
            opacity: isSaving ? 0.7 : 1,
          }}
        >
          {isSaving ? 'Saving…' : 'Continue to item review'}
        </button>
        <span style={{ fontSize: 11, color: 'var(--admin-muted)' }}>
          {rows.filter((r) => r.event_id != null).length} of {Math.max(rows.length, events.length)} mapped
        </span>
      </div>
    </div>
  );
};

export default ExtractionEventMapper;
