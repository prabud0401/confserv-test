import React from 'react';
import { Upload } from 'lucide-react';
import { sectionToolbarIconButtonStyle } from './sectionToolbarIconButtonStyles';

type Props = {
  onClick: () => void;
  ariaLabel?: string;
  comingSoon?: boolean;
  active?: boolean;
};

const SectionAiUploadButton: React.FC<Props> = ({
  onClick,
  ariaLabel = 'AI Upload',
  comingSoon = false,
  active = false,
}) => (
  <button
    type="button"
    aria-label={comingSoon ? `${ariaLabel} — coming soon` : ariaLabel}
    title={comingSoon ? `${ariaLabel} — coming soon` : ariaLabel}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    style={sectionToolbarIconButtonStyle({
      active,
      highlighted: !active && comingSoon,
    })}
  >
    <Upload size={13} color="currentColor" />
  </button>
);

export default SectionAiUploadButton;
