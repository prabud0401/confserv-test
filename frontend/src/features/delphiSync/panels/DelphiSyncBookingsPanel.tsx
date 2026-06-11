import React, { useCallback, useState } from 'react';
import { DELPHI_SYNC_SECTIONS } from '../catalog';
import { bookingsParamsSummary } from '../presets';
import { formatBookingsResult } from '../resultFormatters';
import { useDelphiSyncBookingsSettings } from '../hooks/useDelphiSyncBookingsSettings';
import { useDelphiBookingsPull } from '../hooks/useDelphiBookingsPull';
import { useDelphiSyncLastRun } from '../hooks/useDelphiSyncLastRun';
import DelphiSyncBookingsParamsForm from '../components/DelphiSyncBookingsParamsForm';
import DelphiSyncOperationCard from '../components/DelphiSyncOperationCard';
import DelphiSyncPullNowButton from '../components/DelphiSyncPullNowButton';
import {
  delphiSettingsCardStyle,
  delphiSettingsHelpStyle,
  delphiSettingsSectionTitleStyle,
} from '../settingsStyles';

const DelphiSyncBookingsPanel: React.FC = () => {
  const { params, setParams } = useDelphiSyncBookingsSettings();
  const { pull, isLoading, paramsSummary } = useDelphiBookingsPull();
  const { lastRun, recordRun } = useDelphiSyncLastRun('sync-today');
  const [done, setDone] = useState(false);

  const operation = DELPHI_SYNC_SECTIONS.find((s) => s.id === 'bookings')?.operations.find(
    (o) => o.id === 'sync-today',
  );

  const onPull = useCallback(async () => {
    const outcome = await pull();
    if (!outcome) return;
    recordRun(formatBookingsResult(outcome.result));
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  }, [pull, recordRun]);

  if (!operation) return null;

  return (
    <>
      <p style={delphiSettingsHelpStyle}>
        Configure the default booking pull used across ConfServ. Changes save automatically and apply to
        the bookings header sync, manage bookings toolbar, and detail-page pull buttons.
      </p>

      <div style={delphiSettingsCardStyle}>
        <h3 style={delphiSettingsSectionTitleStyle}>Pull parameters</h3>
        <DelphiSyncBookingsParamsForm state={params} onChange={setParams} />
      </div>

      <DelphiSyncOperationCard
        operation={operation}
        parametersSummary={paramsSummary || bookingsParamsSummary(params)}
        lastRun={lastRun}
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

export default DelphiSyncBookingsPanel;
