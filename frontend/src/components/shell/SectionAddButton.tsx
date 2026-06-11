import React from 'react';
import { Plus } from 'lucide-react';

type Props = {
  onClick: () => void;
  ariaLabel?: string;
};

/** Icon-only add button — matches SectionColumnsButton sizing. */
const SectionAddButton: React.FC<Props> = ({
  onClick,
  ariaLabel = 'Add',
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
      background: 'var(--accent-blue)',
      border: 'none',
      color: '#fff',
      cursor: 'pointer',
      flexShrink: 0,
    }}
  >
    <Plus size={14} color="currentColor" strokeWidth={2.5} />
  </button>
);

export default SectionAddButton;
