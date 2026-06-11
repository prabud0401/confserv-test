import React from 'react';
import { RefreshCw, Check } from 'lucide-react';
import { delphiPrimaryButtonStyle } from '../settingsStyles';

type Props = {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  done?: boolean;
  label?: string;
};

/** Primary Pull now — matches settings Save button styling. */
const DelphiSyncPullNowButton: React.FC<Props> = ({
  onClick,
  isLoading = false,
  disabled = false,
  done = false,
  label = 'Pull now',
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled || isLoading}
    style={{
      ...delphiPrimaryButtonStyle,
      opacity: disabled || isLoading ? 0.55 : 1,
      cursor: disabled || isLoading ? 'wait' : 'pointer',
    }}
  >
    {done ? (
      <Check size={14} color="#fff" />
    ) : (
      <RefreshCw
        size={14}
        color="#fff"
        style={isLoading ? { animation: 'spin 1s linear infinite' } : undefined}
      />
    )}
    {done ? 'Done' : isLoading ? 'Pulling…' : label}
  </button>
);

export default DelphiSyncPullNowButton;
