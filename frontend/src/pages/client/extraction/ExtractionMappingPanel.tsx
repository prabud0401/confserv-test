import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { BookingEventRow } from '@/types/bookingMirror';

type Props = {
  event: BookingEventRow | null;
  sections: string[];
  approvedCountBySection: Map<string, number>;
  onDropSection: (sectionName: string, resultId: number) => void;
};

function SectionDropZone({
  sectionName,
  count,
}: {
  sectionName: string;
  count: number;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `section-${sectionName}`,
    data: { sectionName },
  });

  return (
    <div
      ref={setNodeRef}
      style={{
        padding: '6px 10px',
        marginBottom: 4,
        borderRadius: 4,
        border: `1px dashed ${isOver ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
        background: isOver ? 'rgba(74, 158, 255, 0.08)' : 'var(--admin-surface)',
      }}
    >
      <div
        style={{
          font: '600 11px/1 var(--font-sans)',
          color: 'var(--admin-text)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {sectionName}
      </div>
      <div style={{ fontSize: 10, color: 'var(--admin-muted)', marginTop: 4 }}>
        {count} approved · drop items here to assign
      </div>
    </div>
  );
}

const ExtractionMappingPanel: React.FC<Props> = ({ event, sections, approvedCountBySection }) => {
  const sectionList = sections;

  return (
    <div
      style={{
        flex: '0 0 20%',
        minWidth: 140,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        borderRight: '1px solid var(--admin-border)',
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
        Delphi mapping
      </div>
      <div style={{ padding: 8, overflow: 'auto', flex: 1 }}>
        {event ? (
          <div style={{ marginBottom: 6, font: '500 11px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>
            {event.event_name}
            {event.start_date ? (
              <span style={{ color: 'var(--admin-muted)', marginLeft: 6 }}>{event.start_date.slice(0, 10)}</span>
            ) : null}
          </div>
        ) : (
          <div style={{ marginBottom: 6, fontSize: 11, color: 'var(--admin-muted)' }}>Select an event tab</div>
        )}
        {sectionList.map((sec) => (
          <SectionDropZone key={sec} sectionName={sec} count={approvedCountBySection.get(sec) ?? 0} />
        ))}
      </div>
    </div>
  );
};

export default ExtractionMappingPanel;
