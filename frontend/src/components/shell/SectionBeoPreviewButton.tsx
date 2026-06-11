import React from 'react';
import { Eye } from 'lucide-react';
import { sectionToolbarIconButtonStyle } from './sectionToolbarIconButtonStyles';

type Props = {
  onClick: () => void;
  ariaLabel?: string;
  active?: boolean;
};

const SectionBeoPreviewButton: React.FC<Props> = ({
  onClick,
  ariaLabel = 'BEO Preview',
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
    <Eye size={13} color="currentColor" />
  </button>
);

export default SectionBeoPreviewButton;
