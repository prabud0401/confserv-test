import React from 'react';
import { formatUSDateTime } from '@/lib/dateFormat';
import type { DelphiSyncLastRun } from '../sessionStorage';

type Props = {
  lastRun: DelphiSyncLastRun | null;
  placeholder?: string;
};

const DelphiSyncLastResult: React.FC<Props> = ({
  lastRun,
  placeholder = 'No run this session',
}) => {
  if (!lastRun) {
    return (
      <span style={{ font: '400 10px/1.4 var(--font-sans)', color: 'var(--admin-dim)' }}>{placeholder}</span>
    );
  }
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{ font: '500 10px/1.3 var(--font-sans)', color: 'var(--admin-text)' }}>{lastRun.summary}</div>
      <div style={{ font: '400 9px/1.3 var(--font-mono)', color: 'var(--admin-muted)', marginTop: 2 }}>
        {formatUSDateTime(lastRun.finishedAt)}
      </div>
    </div>
  );
};

export default DelphiSyncLastResult;
