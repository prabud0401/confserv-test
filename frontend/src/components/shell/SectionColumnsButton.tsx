import React from 'react';
import { Columns3 } from 'lucide-react';

type Props = {
  onClick: () => void;
  ariaLabel?: string;
};

/** Icon-only pill — column settings (matches bookings table action header). */
const SectionColumnsButton: React.FC<Props> = ({
  onClick,
  ariaLabel = 'Configure columns',
}) => (
  <button
    type="button"
    aria-label={ariaLabel}
    title={ariaLabel}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: 28,
      height: 28,
      padding: 0,
      borderRadius: 9999,
      background: 'transparent',
      border: '1px solid var(--admin-border)',
      color: 'var(--admin-dim)',
      cursor: 'pointer',
      flexShrink: 0,
    }}
  >
    <Columns3 size={13} color="currentColor" />
  </button>
);

export default SectionColumnsButton;
