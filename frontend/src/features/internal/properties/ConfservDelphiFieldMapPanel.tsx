import React, { useState } from 'react';

import {
  CONF_SERV_DELPHI_MAP_SECTIONS,
  type DelphiMapRow,
  type DelphiMapSection,
} from '@/features/internal/properties/confservDelphiFieldMapData';

const thCls =
  'px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap';
const tdCls = 'px-3 py-1.5 text-[11px] align-top';

function SectionTable({ sec }: { sec: DelphiMapSection }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div
      style={{
        border: '1px solid var(--admin-border)',
        borderRadius: 8,
        overflow: 'hidden',
        background: 'var(--admin-surface)',
      }}
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setCollapsed((v) => !v)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          width: '100%',
          padding: '10px 14px',
          background: sec.accent,
          borderBottom: collapsed ? 'none' : `1px solid ${sec.borderAccent}`,
          cursor: 'pointer',
          border: 'none',
          textAlign: 'left',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 18,
            height: 18,
            borderRadius: 4,
            background: sec.borderAccent,
            color: '#fff',
            fontSize: 10,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {collapsed ? '▸' : '▾'}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
            <code
              className="text-[11px] font-semibold"
              style={{ color: sec.borderAccent }}
            >
              {sec.sfObject}
            </code>
            <span style={{ color: 'var(--admin-dim)', fontSize: 12 }}>→</span>
            <code className="text-[11px] font-semibold" style={{ color: 'var(--admin-text)' }}>
              {sec.sqlTable}
            </code>
          </div>
          <div className="text-[10px] mt-0.5" style={{ color: 'var(--admin-muted)' }}>
            {sec.subtitle}
          </div>
        </div>
        <span
          className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
          style={{
            background: sec.borderAccent,
            color: '#fff',
            flexShrink: 0,
          }}
        >
          {sec.rows.length} fields
        </span>
      </button>

      {/* Table body */}
      {!collapsed && (
        <div style={{ overflowX: 'auto' }}>
          <table className="w-full border-collapse" style={{ minWidth: 500 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--admin-border)', background: 'var(--admin-bg)' }}>
                <th className={thCls} style={{ color: 'var(--admin-dim)', width: 32 }}>#</th>
                <th className={thCls} style={{ color: 'var(--admin-dim)' }}>Salesforce / Delphi field</th>
                <th className={thCls} style={{ color: 'var(--admin-dim)', width: 20, textAlign: 'center' }}></th>
                <th className={thCls} style={{ color: 'var(--admin-dim)' }}>SQL column</th>
                <th className={thCls} style={{ color: 'var(--admin-dim)' }}>Notes</th>
              </tr>
            </thead>
            <tbody>
              {sec.rows.map((r: DelphiMapRow, i: number) => (
                <tr
                  key={`${sec.id}-${i}`}
                  style={{
                    borderBottom: '1px solid var(--admin-border)',
                    color: 'var(--admin-text)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.015)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = '')}
                >
                  <td className={tdCls} style={{ color: 'var(--admin-dim)', fontSize: 10, fontVariantNumeric: 'tabular-nums' }}>
                    {i + 1}
                  </td>
                  <td className={tdCls}>
                    <code
                      className="text-[10px] font-mono"
                      style={{
                        color: r.sf.startsWith('(') || r.sf.startsWith('DELPHI_')
                          ? 'var(--admin-muted)'
                          : sec.borderAccent,
                        fontStyle: r.sf.startsWith('(') ? 'italic' : undefined,
                      }}
                    >
                      {r.sf}
                    </code>
                  </td>
                  <td className={tdCls} style={{ textAlign: 'center', color: 'var(--admin-dim)', fontSize: 13 }}>
                    →
                  </td>
                  <td className={tdCls}>
                    <code className="text-[10px] font-mono font-semibold" style={{ color: 'var(--admin-text)' }}>
                      {r.sql}
                    </code>
                  </td>
                  <td className={tdCls}>
                    {r.note && (
                      <span className="text-[9px]" style={{ color: 'var(--admin-muted)' }}>
                        {r.note}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const ConfservDelphiFieldMapPanel: React.FC = () => {
  const totalFields = CONF_SERV_DELPHI_MAP_SECTIONS.reduce((s, sec) => s + sec.rows.length, 0);

  return (
    <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Summary bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div className="text-[11px]" style={{ color: 'var(--admin-muted)' }}>
          <strong style={{ color: 'var(--admin-text)' }}>{CONF_SERV_DELPHI_MAP_SECTIONS.length}</strong> Salesforce objects,{' '}
          <strong style={{ color: 'var(--admin-text)' }}>{totalFields}</strong> mapped fields
        </div>
        <div style={{ flex: 1 }} />
        <div className="flex gap-2 flex-wrap">
          {CONF_SERV_DELPHI_MAP_SECTIONS.map((sec) => (
            <span
              key={sec.id}
              className="text-[9px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: sec.accent, border: `1px solid ${sec.borderAccent}`, color: sec.borderAccent }}
            >
              {sec.sfObject} ({sec.rows.length})
            </span>
          ))}
        </div>
      </div>

      {/* Section tables */}
      {CONF_SERV_DELPHI_MAP_SECTIONS.map((sec) => (
        <SectionTable key={sec.id} sec={sec} />
      ))}
    </div>
  );
};

export default ConfservDelphiFieldMapPanel;
