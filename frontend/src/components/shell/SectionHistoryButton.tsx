import React from 'react';
import { History } from 'lucide-react';
import { sectionToolbarIconButtonStyle } from './sectionToolbarIconButtonStyles';

type Props = {
  onClick: () => void;
  ariaLabel?: string;
  changeCount?: number;
  active?: boolean;
};

const SectionHistoryButton: React.FC<Props> = ({
  onClick,
  ariaLabel = 'View field change history',
  changeCount,
  active = false,
}) => (
  <button
    type="button"
    aria-label={ariaLabel}
    title={
      changeCount != null && changeCount > 0
        ? `${changeCount} recorded change${changeCount === 1 ? '' : 's'}`
        : ariaLabel
    }
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    style={sectionToolbarIconButtonStyle({
      active,
      highlighted: !active && !!changeCount,
    })}
  >
    <History size={13} color="currentColor" />
  </button>
);

export default SectionHistoryButton;
