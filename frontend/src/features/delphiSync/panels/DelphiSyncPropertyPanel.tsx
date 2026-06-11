import React, { useCallback, useMemo, useState } from 'react';
import { useSyncPropertyWorkbookFromDelphiMutation } from '@/services/bookingEventsApi';
import { apiErrorMessage, notifyError, notifySuccess } from '@/lib/notify';
import { DELPHI_SYNC_SECTIONS } from '../catalog';
import { formatWorkbookResult } from '../resultFormatters';
import { useDelphiSyncLastRun } from '../hooks/useDelphiSyncLastRun';
import DelphiSyncOperationCard from '../components/DelphiSyncOperationCard';
import DelphiSyncPullNowButton from '../components/DelphiSyncPullNowButton';
import { delphiSettingsHelpStyle } from '../settingsStyles';

const DelphiSyncPropertyPanel: React.FC = () => {
  const [syncWorkbook, { isLoading }] = useSyncPropertyWorkbookFromDelphiMutation();
  const { lastRun, recordRun } = useDelphiSyncLastRun('sync-workbook');
  const [done, setDone] = useState(false);

  const operation = useMemo(
    () => DELPHI_SYNC_SECTIONS.find((s) => s.id === 'property')?.operations.find((o) => o.id === 'sync-workbook'),
    [],
  );

  const onPull = useCallback(async () => {
    if (!operation) return;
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
  }, [operation, syncWorkbook, recordRun]);

  if (!operation) return null;

  const warning = (
    <p style={{ font: '400 11px/1.45 var(--font-sans)', color: 'var(--admin-dim)', margin: '8px 0 0' }}>
      Also runs catalog pull for every property with a Salesforce Id. This can take several minutes.
    </p>
  );

  return (
    <>
      <p style={delphiSettingsHelpStyle}>
        Sync the Delphi property workbook for the portfolio. Run this first before per-hotel catalog and
        booking pulls.
      </p>

      <DelphiSyncOperationCard
        operation={operation}
        parametersSummary="Portfolio-wide · DELPHI_PROPERTY_WORKBOOK_LIMIT (server env)"
        lastRun={lastRun}
        extra={warning}
        actions={
          <DelphiSyncPullNowButton
            onClick={() => void onPull()}
            isLoading={isLoading}
            done={done}
          />
        }
      />
    </>
  );
};

export default DelphiSyncPropertyPanel;
