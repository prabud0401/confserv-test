import React from 'react';
import { FileText } from 'lucide-react';
import { sectionToolbarIconButtonStyle } from './sectionToolbarIconButtonStyles';

type Props = {
  onClick: () => void;
  ariaLabel?: string;
  active?: boolean;
};

const SectionSourceButton: React.FC<Props> = ({
  onClick,
  ariaLabel = 'View source document',
  active = false,
}) => (
  <button
    type="button"
    aria-label={ariaLabel}
    title={ariaLabel}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    style={sectionToolbarIconButtonStyle({ active })}
  >
    <FileText size={13} color="currentColor" />
  </button>
);

export default SectionSourceButton;
