import React from 'react';
import { Mail } from 'lucide-react';
import { sectionToolbarIconButtonStyle } from './sectionToolbarIconButtonStyles';

type Props = {
  onClick: () => void;
  ariaLabel?: string;
  emailCount?: number;
  active?: boolean;
};

const SectionEmailsButton: React.FC<Props> = ({
  onClick,
  ariaLabel = 'Emails',
  emailCount = 0,
  active = false,
}) => {
  const label =
    emailCount > 0 ? `${ariaLabel} (${emailCount})` : ariaLabel;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={sectionToolbarIconButtonStyle({
        active,
        highlighted: !active && emailCount > 0,
      })}
    >
      <Mail size={13} color="currentColor" />
      {emailCount > 0 ? (
        <span
          style={{
            position: 'absolute',
            top: -4,
            right: -4,
            minWidth: 14,
            height: 14,
            padding: '0 3px',
            borderRadius: 9999,
            background: 'var(--accent-blue)',
            color: '#fff',
            font: '700 8px/14px var(--font-mono)',
            textAlign: 'center',
          }}
        >
          {emailCount > 9 ? '9+' : emailCount}
        </span>
      ) : null}
    </button>
  );
};

export default SectionEmailsButton;
