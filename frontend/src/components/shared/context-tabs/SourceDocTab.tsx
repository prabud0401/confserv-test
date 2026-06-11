import React, { useMemo, useState } from 'react';
import {
  useGetBookingExtractionSourceQuery,
  useGetItemExtractionSourceQuery,
  useGetPortalExtractionSourceQuery,
  useGetPortalItemExtractionSourceQuery,
} from '@/services/bookingEventsApi';
import { formatUSDateTime } from '@/lib/dateFormat';

type Props = {
  bookingId?: number;
  selectedItemId?: number | null;
  clientMode?: boolean;
  sessionToken?: string;
};

function highlightSnippetInText(sourceText: string, snippet: string | null | undefined): React.ReactNode {
  if (!sourceText) return <span style={{ color: 'var(--admin-muted)' }}>(No document text available)</span>;
  if (!snippet?.trim() || !sourceText.includes(snippet)) {
    return sourceText;
  }
  const parts = sourceText.split(snippet);
  const nodes: React.ReactNode[] = [];
  parts.forEach((part, i) => {
    if (part) nodes.push(<span key={`p-${i}`}>{part}</span>);
    if (i < parts.length - 1) {
      nodes.push(
        <mark
          key={`m-${i}`}
          style={{
            background: 'rgba(234, 179, 8, 0.35)',
            padding: '0 2px',
            borderRadius: 2,
          }}
        >
          {snippet}
        </mark>,
      );
    }
  });
  return nodes;
}

const SourceDocTab: React.FC<Props> = ({
  bookingId,
  selectedItemId = null,
  clientMode = false,
  sessionToken,
}) => {
  const { data: staffJobs } = useGetBookingExtractionSourceQuery(bookingId ?? 0, {
    skip: clientMode || !bookingId,
  });
  const { data: portalJobs } = useGetPortalExtractionSourceQuery(sessionToken ?? '', {
    skip: !clientMode || !sessionToken,
  });
  const jobs = clientMode ? portalJobs?.jobs ?? [] : staffJobs?.jobs ?? [];

  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const activeJobId = selectedJobId ?? jobs[0]?.job_id ?? null;

  const { data: itemSourceStaff } = useGetItemExtractionSourceQuery(selectedItemId ?? 0, {
    skip: !selectedItemId || clientMode,
  });
  const { data: itemSourcePortal } = useGetPortalItemExtractionSourceQuery(
    { sessionToken: sessionToken ?? '', itemId: selectedItemId ?? 0 },
    { skip: !selectedItemId || !clientMode || !sessionToken },
  );
  const itemSource = clientMode ? itemSourcePortal : itemSourceStaff;

  const activeJob = useMemo(
    () => jobs.find((j) => j.job_id === activeJobId) ?? jobs[0],
    [jobs, activeJobId],
  );

  const sourceText = useMemo(() => {
    if (selectedItemId && itemSource?.source_document_text) {
      return itemSource.source_document_text;
    }
    if (selectedItemId && itemSource && !itemSource.source_document_text) {
      return activeJob?.source_document_text ?? '';
    }
    return activeJob?.source_document_text ?? '';
  }, [selectedItemId, itemSource, activeJob]);

  const highlight = selectedItemId ? itemSource?.snippet : null;

  if (!bookingId && !clientMode) {
    return (
      <div style={{ fontSize: 12, color: 'var(--admin-muted)', padding: 8 }}>
        Source document preview requires a booking context.
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div style={{ fontSize: 12, color: 'var(--admin-muted)', padding: 8 }}>
        No AI document extraction has been run for this booking yet.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 }}>
      <div>
        <span
          style={{
            font: '700 10px/1 var(--font-mono)',
            textTransform: 'uppercase',
            letterSpacing: '.06em',
            color: 'var(--admin-muted)',
          }}
        >
          Source document
        </span>
        {jobs.length > 1 ? (
          <select
            value={activeJobId ?? ''}
            onChange={(e) => setSelectedJobId(Number(e.target.value))}
            style={{
              display: 'block',
              marginTop: 6,
              width: '100%',
              padding: '4px 8px',
              borderRadius: 4,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              font: '400 11px/1 var(--font-sans)',
            }}
          >
            {jobs.map((j) => (
              <option key={j.job_id} value={j.job_id}>
                {j.file_name}
              </option>
            ))}
          </select>
        ) : (
          <div style={{ font: '500 13px/1.3 var(--font-sans)', color: 'var(--admin-text)', marginTop: 4 }}>
            {activeJob?.file_name ?? 'Document'}
          </div>
        )}
        {activeJob?.created_at ? (
          <div style={{ font: '400 11px/1.3 var(--font-mono)', color: 'var(--admin-muted)', marginTop: 4 }}>
            Uploaded {formatUSDateTime(activeJob.created_at)}
          </div>
        ) : null}
      </div>

      {selectedItemId && !itemSource ? (
        <div style={{ fontSize: 12, color: 'var(--admin-muted)' }}>
          This line item was not created from an uploaded document (no extraction link).
        </div>
      ) : selectedItemId && itemSource ? (
        <div style={{ fontSize: 11, color: 'var(--admin-muted)' }}>
          Match: {itemSource.match_status} · {Math.round(itemSource.confidence * 100)}% confidence
          {itemSource.snippet ? (
            <div
              style={{
                marginTop: 6,
                padding: 6,
                background: 'var(--admin-bg)',
                borderRadius: 4,
                font: '400 11px/1.4 var(--font-mono)',
                color: 'var(--admin-dim)',
              }}
            >
              “{itemSource.snippet}”
            </div>
          ) : null}
        </div>
      ) : (
        <div style={{ fontSize: 11, color: 'var(--admin-muted)' }}>
          Select a line item to highlight its source in the document.
        </div>
      )}

      <div
        style={{
          flex: 1,
          minHeight: 120,
          maxHeight: 420,
          overflow: 'auto',
          background: 'var(--admin-bg)',
          borderRadius: 8,
          padding: 10,
          font: '400 11px/1.55 var(--font-mono)',
          color: 'var(--admin-dim)',
          border: '1px solid var(--admin-border)',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {highlightSnippetInText(sourceText, highlight)}
      </div>
    </div>
  );
};

export default SourceDocTab;
