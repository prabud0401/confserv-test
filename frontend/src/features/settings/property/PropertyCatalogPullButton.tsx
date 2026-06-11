import React, { useCallback, useState } from 'react';
import { usePullTemplatesForPropertyMutation } from '@/services/bookingEventsApi';
import { apiErrorMessage, notifyError, notifySuccess } from '@/lib/notify';
import { formatCatalogResult } from '@/features/delphiSync/resultFormatters';
import { useDelphiSyncLastRun } from '@/features/delphiSync/hooks/useDelphiSyncLastRun';
import DelphiSyncPullNowButton from '@/features/delphiSync/components/DelphiSyncPullNowButton';

type Props = {
  propertyId: number;
  propertyName?: string;
  label?: string;
};

/** Single-property catalog pull — use once per hotel row, not in a batch grid. */
export const PropertyCatalogPullButton: React.FC<Props> = ({
  propertyId,
  propertyName,
  label = 'Pull catalog',
}) => {
  const [pullTemplates, { isLoading }] = usePullTemplatesForPropertyMutation();
  const { recordRun } = useDelphiSyncLastRun('pull-templates', propertyId);
  const [done, setDone] = useState(false);

  const onPull = useCallback(async () => {
    try {
      const r = await pullTemplates(propertyId).unwrap();
      const summary = formatCatalogResult(r);
      recordRun(summary);
      notifySuccess(propertyName ? `${propertyName}: ${summary}` : summary);
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } catch (e) {
      notifyError(
        apiErrorMessage(e, propertyName ? `Catalog pull failed for ${propertyName}` : 'Catalog pull failed'),
      );
    }
  }, [propertyId, propertyName, pullTemplates, recordRun]);

  return (
    <DelphiSyncPullNowButton
      onClick={() => void onPull()}
      isLoading={isLoading}
      done={done}
      label={label}
    />
  );
};

export default PropertyCatalogPullButton;
