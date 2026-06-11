import React from 'react';
import type { BookingDetailSection } from '@/features/settings/mainTablesConfig';
import TableViewColumnEditor from '@/features/tableViews/TableViewColumnEditor';

const sectionCardStyle: React.CSSProperties = {
  background: 'var(--admin-surface)',
  border: '1px solid var(--admin-border)',
  borderRadius: 10,
  overflow: 'hidden',
  marginBottom: 12,
};

const sectionHeaderStyle: React.CSSProperties = {
  padding: '10px 16px',
  borderBottom: '1px solid var(--admin-border)',
  font: '600 9px/1 var(--font-mono)',
  letterSpacing: '.12em',
  textTransform: 'uppercase',
  color: 'var(--admin-dim)',
};

type Props = {
  sections: BookingDetailSection[];
};

const SectionsSettingsPanel: React.FC<Props> = ({ sections }) => (
  <div>
    {sections.map((section) => (
      <div key={section.id} style={sectionCardStyle}>
        <div style={sectionHeaderStyle}>{section.label}</div>
        <TableViewColumnEditor viewKey={section.viewKey} />
      </div>
    ))}
  </div>
);

export default SectionsSettingsPanel;
