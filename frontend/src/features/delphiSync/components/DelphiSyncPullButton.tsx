import React from 'react';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/internal/ui';

type Props = {
  label?: string;
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  done?: boolean;
  variant?: 'default' | 'primary';
  size?: 'sm' | 'md';
};

/** Standalone Pull now control — wire any async handler from parent. */
const DelphiSyncPullButton: React.FC<Props> = ({
  label = 'Pull now',
  onClick,
  isLoading = false,
  disabled = false,
  done = false,
  variant = 'primary',
  size = 'md',
}) => (
  <IconButton
    label={label}
    title={done ? 'Done' : isLoading ? 'Pulling…' : label}
    onClick={onClick}
    disabled={disabled || isLoading}
    variant={done ? 'default' : variant}
    size={size}
  >
    {done ? (
      <Icon.Check s={14} c="var(--accent-green)" />
    ) : (
      <Icon.Refresh s={14} c="currentColor" />
    )}
  </IconButton>
);

export default DelphiSyncPullButton;
