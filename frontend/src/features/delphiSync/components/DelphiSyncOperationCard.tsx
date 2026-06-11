import React from 'react';
import type { DelphiSyncOperation } from '../catalog';
import type { DelphiSyncLastRun } from '../sessionStorage';
import DelphiSyncOperationDetails from './DelphiSyncOperationDetails';
import DelphiSyncLastResult from './DelphiSyncLastResult';
import {
  delphiSettingsCardStyle,
  delphiScopeBadgeStyle,
} from '../settingsStyles';

type Props = {
  operation: DelphiSyncOperation;
  parametersSummary?: string;
  lastRun: DelphiSyncLastRun | null;
  actions: React.ReactNode;
  extra?: React.ReactNode;
};

/** Single operation card — settings-page card pattern (not a wide ops table). */
const DelphiSyncOperationCard: React.FC<Props> = ({
  operation,
  parametersSummary,
  lastRun,
  actions,
  extra,
}) => (
  <div style={delphiSettingsCardStyle}>
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
      <div style={{ flex: '1 1 200px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <strong style={{ font: '600 13px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>
            {operation.title}
          </strong>
          <span style={delphiScopeBadgeStyle}>{operation.scope}</span>
        </div>
        <p style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)', margin: '6px 0 0' }}>
          {operation.summary}
        </p>
      </div>
      <div style={{ flexShrink: 0 }}>{actions}</div>
    </div>
    {parametersSummary ? (
      <p style={{ font: '400 11px/1.4 var(--font-mono)', color: 'var(--admin-dim)', margin: '0 0 10px' }}>
        {parametersSummary}
      </p>
    ) : null}
    {extra}
    <div
      style={{
        marginTop: 10,
        paddingTop: 10,
        borderTop: '1px solid var(--admin-border)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      <div>
        <div style={{ font: '600 9px/1 var(--font-mono)', letterSpacing: '.1em', color: 'var(--admin-dim)', marginBottom: 4 }}>
          LAST RESULT
        </div>
        <DelphiSyncLastResult lastRun={lastRun} />
      </div>
      <DelphiSyncOperationDetails operation={operation} />
    </div>
  </div>
);

export default DelphiSyncOperationCard;
