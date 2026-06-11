import React from 'react';
import type { DelphiSyncOperation } from '../catalog';
import DelphiSyncOperationDetails from './DelphiSyncOperationDetails';
import DelphiSyncLastResult from './DelphiSyncLastResult';
import type { DelphiSyncLastRun } from '../sessionStorage';

export type DelphiSyncOperationRow = {
  operation: DelphiSyncOperation;
  parametersSummary?: string;
  lastRun: DelphiSyncLastRun | null;
  actions: React.ReactNode;
  extra?: React.ReactNode;
};

type Props = {
  rows: DelphiSyncOperationRow[];
};

const scopeBadge: React.CSSProperties = {
  font: '600 7px/1 var(--font-mono)',
  letterSpacing: '.06em',
  textTransform: 'uppercase',
  padding: '2px 6px',
  borderRadius: 3,
  background: 'var(--admin-bg)',
  color: 'var(--admin-muted)',
};

const th: React.CSSProperties = {
  font: '600 9px/1 var(--font-mono)',
  letterSpacing: '.1em',
  textTransform: 'uppercase',
  color: 'var(--admin-dim)',
  textAlign: 'left',
  padding: '8px 10px',
  borderBottom: '1px solid var(--admin-border)',
};

const td: React.CSSProperties = {
  padding: '12px 10px',
  borderBottom: '1px solid var(--admin-border)',
  verticalAlign: 'top',
};

/** Operations table shell — pass row actions from parent panels. */
const DelphiSyncOperationsTable: React.FC<Props> = ({ rows }) => (
  <div style={{ overflowX: 'auto' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <th style={th}>Operation</th>
          <th style={th}>Scope</th>
          <th style={th}>Parameters</th>
          <th style={th}>Actions</th>
          <th style={th}>Last result</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ operation, parametersSummary, lastRun, actions, extra }) => (
          <tr key={operation.id}>
            <td style={td}>
              <div style={{ font: '600 12px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>{operation.title}</div>
              <DelphiSyncOperationDetails operation={operation} />
              {extra}
            </td>
            <td style={td}>
              <span style={scopeBadge}>{operation.scope}</span>
            </td>
            <td style={{ ...td, font: '400 10px/1.4 var(--font-sans)', color: 'var(--admin-muted)', maxWidth: 280 }}>
              {parametersSummary ?? '—'}
            </td>
            <td style={td}>{actions}</td>
            <td style={{ ...td, minWidth: 160 }}>
              <DelphiSyncLastResult lastRun={lastRun} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default DelphiSyncOperationsTable;
