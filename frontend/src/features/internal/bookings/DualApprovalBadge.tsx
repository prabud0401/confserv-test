import React from 'react';
import type { EventItemChangelogEntry } from '@/types/bookingMirror';
import { getFieldDualApproval, type ApprovalSlotStatus } from '@/lib/fieldChangeReview';

const slotColor: Record<ApprovalSlotStatus, string> = {
  none: 'var(--admin-dim)',
  pending: '#b45309',
  approved: '#059669',
  rejected: '#be123c',
};

function slotLabel(status: ApprovalSlotStatus): string {
  if (status === 'approved') return '✓';
  if (status === 'rejected') return '✗';
  if (status === 'pending') return '…';
  return '–';
}

type Props = {
  fieldKey: string;
  itemChangelog: EventItemChangelogEntry[];
};

const DualApprovalBadge: React.FC<Props> = ({ fieldKey, itemChangelog }) => {
  const dual = getFieldDualApproval(fieldKey, itemChangelog);
  if (dual.admin === 'none' && dual.client === 'none') return null;

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        font: '600 9px/1 var(--font-mono)',
        color: 'var(--admin-muted)',
      }}
      title="Admin approval · Client approval"
    >
      <span style={{ color: slotColor[dual.admin] }}>A{slotLabel(dual.admin)}</span>
      <span style={{ color: slotColor[dual.client] }}>C{slotLabel(dual.client)}</span>
    </span>
  );
};

export default DualApprovalBadge;
