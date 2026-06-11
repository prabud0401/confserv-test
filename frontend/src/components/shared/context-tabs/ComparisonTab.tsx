import React, { useState } from 'react';

/** Mock field comparison (real compare TBD). */
const ComparisonTab: React.FC = () => {
  type Row = { f: string; asked: string; final: string; match: boolean; change?: 'changed' | 'added' };
  const fields: Row[] = [
    { f: 'Room Layout', asked: 'Theater', final: 'Theater', match: true },
    { f: 'Table Count', asked: '8', final: '8', match: true },
    { f: 'AM Break Menu', asked: 'Continental Plus', final: 'Continental Plus', match: true },
    { f: 'Lunch Menu', asked: '"Something light"', final: 'Exec Lunch B', match: false, change: 'changed' },
    { f: 'Lunch Service', asked: '—', final: 'Plated', match: false, change: 'added' },
    { f: 'PM Break', asked: 'Cookies & coffee', final: 'Cookies & coffee', match: true },
    { f: 'AV: Projector', asked: 'Yes', final: 'Yes', match: true },
    { f: 'AV: Mics', asked: '2 wireless', final: '2 wireless', match: true },
    { f: 'AV: Recording', asked: 'On request', final: 'Confirmed', match: false, change: 'changed' },
    { f: 'Dietary', asked: '2 vegan, 1 nut', final: '2 vegan, 1 nut', match: true },
  ];
  const [showAll, setShowAll] = useState(true);
  const visible = showAll ? fields : fields.filter((x) => !x.match);
  const matched = fields.filter((x) => x.match).length;
  const changed = fields.filter((x) => x.change === 'changed').length;
  const added = fields.filter((x) => x.change === 'added').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ font: '700 10px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--admin-muted)' }}>Comparison</span>
        <div style={{ flex: 1 }} />
        <button type="button" onClick={() => setShowAll(!showAll)} style={{ font: '500 10px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--accent-blue)', background: 'transparent', border: 'none', cursor: 'pointer' }}>{showAll ? 'Changed only' : 'Show all'}</button>
      </div>
      <div style={{ borderRadius: 8, border: '1px solid var(--admin-border)', overflow: 'hidden', fontSize: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 70px', background: 'var(--admin-bg)' }}>
          {['Field', 'Customer Asked', 'CS Final', 'Match?'].map((h) => (
            <div key={h} style={{ padding: '8px 10px', font: '700 9px/1 var(--font-mono)', textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--admin-muted)', borderBottom: '1px solid var(--admin-border)' }}>{h}</div>
          ))}
        </div>
        {visible.map((row, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 70px', borderBottom: i < visible.length - 1 ? '1px solid var(--admin-border)' : 'none', background: !row.match ? 'rgba(180,83,9,.04)' : 'transparent' }}>
            <div style={{ padding: '7px 10px', font: '500 11px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>{row.f}</div>
            <div style={{ padding: '7px 10px', font: '400 11px/1.3 var(--font-sans)', color: 'var(--admin-dim)' }}>{row.asked}</div>
            <div style={{ padding: '7px 10px', font: '500 11px/1.3 var(--font-sans)', color: row.match ? 'var(--admin-text)' : '#b45309' }}>{row.final}</div>
            <div style={{ padding: '7px 10px', font: '500 11px/1 var(--font-sans)', color: row.match ? '#059669' : '#b45309' }}>{row.match ? '✓' : row.change === 'added' ? '➕' : '✏️'}</div>
          </div>
        ))}
      </div>
      <div style={{ font: '400 11px/1.3 var(--font-sans)', color: 'var(--admin-muted)', textAlign: 'center' }}>
        {matched} match · {changed} changed · {added} added by CS
      </div>
    </div>
  );
};

export default ComparisonTab;
