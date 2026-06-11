import React, { useCallback, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/internal/ui';
import { useDelphiBookingsPull } from '@/features/delphiSync/hooks/useDelphiBookingsPull';

const PullButton: React.FC<{ context?: string }> = ({ context }) => {
  const { pull, isLoading, paramsSummary } = useDelphiBookingsPull();
  const [done, setDone] = useState(false);

  const onPull = useCallback(async () => {
    const outcome = await pull();
    if (!outcome) return;
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  }, [pull]);

  return (
    <IconButton
      label="Sync from Delphi"
      title={
        done
          ? 'Done'
          : isLoading
            ? 'Pulling…'
            : `${context ? `${context}: ` : ''}${paramsSummary}`
      }
      onClick={() => void onPull()}
      disabled={isLoading}
      variant={done ? 'default' : 'primary'}
    >
      {done ? <Icon.Check s={14} c="var(--accent-green)" /> : <Icon.Refresh s={14} c="currentColor" />}
    </IconButton>
  );
};

export default PullButton;
