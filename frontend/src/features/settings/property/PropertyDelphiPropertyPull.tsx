import React, { useCallback, useMemo, useState } from 'react';
import { useSyncPropertyWorkbookFromDelphiMutation } from '@/services/bookingEventsApi';
import type { ConfservPropertyRow } from '@/types/bookingMirror';
import { apiErrorMessage, notifyError, notifySuccess } from '@/lib/notify';
import { DELPHI_SYNC_SECTIONS } from '@/features/delphiSync/catalog';
import { formatWorkbookResult } from '@/features/delphiSync/resultFormatters';
import { useDelphiSyncLastRun } from '@/features/delphiSync/hooks/useDelphiSyncLastRun';
import DelphiSyncOperationCard from '@/features/delphiSync/components/DelphiSyncOperationCard';
import DelphiSyncPullNowButton from '@/features/delphiSync/components/DelphiSyncPullNowButton';
import PropertyDelphiCatalogPull from './PropertyDelphiCatalogPull';
import { delphiSettingsHelpStyle } from '@/features/delphiSync/settingsStyles';

type Props = {
  properties: ConfservPropertyRow[];
  isAllProperties: boolean;
};

/** Property workbook pulls — portfolio bulk when all properties, per-hotel refresh otherwise. */
const PropertyDelphiPropertyPull: React.FC<Props> = ({ properties, isAllProperties }) => {
  const workbookOp = useMemo(
    () => DELPHI_SYNC_SECTIONS.find((s) => s.id === 'property')?.operations.find((o) => o.id === 'sync-workbook'),
    [],
  );
  const refreshOp = useMemo(
    () => DELPHI_SYNC_SECTIONS.find((s) => s.id === 'property')?.operations.find((o) => o.id === 'refresh-location'),
    [],
  );

  const [syncWorkbook, { isLoading }] = useSyncPropertyWorkbookFromDelphiMutation();
  const { lastRun, recordRun } = useDelphiSyncLastRun('sync-workbook');
  const [done, setDone] = useState(false);

  const onPortfolioPull = useCallback(async () => {
    if (!workbookOp) return;
    try {
      const r = await syncWorkbook().unwrap();
      const summary = formatWorkbookResult(r);
      recordRun(summary);
      notifySuccess(summary);
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } catch (e) {
      notifyError(apiErrorMessage(e, 'Property workbook sync failed'));
    }
  }, [workbookOp, syncWorkbook, recordRun]);

  if (isAllProperties && workbookOp) {
    return (
      <>
        <p style={delphiSettingsHelpStyle}>
          Sync all NIHRM Location rows for the portfolio. Also runs catalog pull for every property with a
          Salesforce Id. Use this when onboarding new hotels or refreshing the property directory.
        </p>
        <DelphiSyncOperationCard
          operation={workbookOp}
          parametersSummary="Portfolio-wide · DELPHI_PROPERTY_WORKBOOK_LIMIT (server env)"
          lastRun={lastRun}
          extra={
            <p style={{ font: '400 11px/1.45 var(--font-sans)', color: 'var(--admin-dim)', margin: '8px 0 0' }}>
              Also runs catalog pull for every property with a Salesforce Id. This can take several minutes.
            </p>
          }
          actions={
            <DelphiSyncPullNowButton
              onClick={() => void onPortfolioPull()}
              isLoading={isLoading}
              done={done}
            />
          }
        />
      </>
    );
  }

  return (
    <>
      <p style={delphiSettingsHelpStyle}>
        Refresh the Delphi Location workbook row for {properties.length === 1 ? 'this hotel' : 'each selected hotel'}.
        {refreshOp ? ' Runs as step 1 of the catalog pull below.' : ''}
      </p>
      <PropertyDelphiCatalogPull properties={properties} />
    </>
  );
};

export default PropertyDelphiPropertyPull;
