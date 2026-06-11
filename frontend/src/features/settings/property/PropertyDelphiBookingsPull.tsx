import React, { useCallback, useMemo, useState } from 'react';
import { DELPHI_SYNC_SECTIONS } from '@/features/delphiSync/catalog';
import { formatBookingsResult } from '@/features/delphiSync/resultFormatters';
import { useDelphiBookingsPull } from '@/features/delphiSync/hooks/useDelphiBookingsPull';
import { useDelphiSyncBookingsSettings } from '@/features/delphiSync/hooks/useDelphiSyncBookingsSettings';
import { useDelphiSyncLastRun } from '@/features/delphiSync/hooks/useDelphiSyncLastRun';
import { bookingsParamsSummary } from '@/features/delphiSync/presets';
import DelphiSyncBookingsParamsForm from '@/features/delphiSync/components/DelphiSyncBookingsParamsForm';
import DelphiSyncOperationCard from '@/features/delphiSync/components/DelphiSyncOperationCard';
import DelphiSyncPullNowButton from '@/features/delphiSync/components/DelphiSyncPullNowButton';
import {
  delphiSettingsCardStyle,
  delphiSettingsHelpStyle,
  delphiSettingsSectionTitleStyle,
} from '@/features/delphiSync/settingsStyles';
import type { ConfservPropertyRow } from '@/types/bookingMirror';

type Props = {
  properties: ConfservPropertyRow[];
  propertyCount: number;
  propertyLabel: string;
};

function eligiblePropertySalesforceIds(properties: ConfservPropertyRow[]): string[] {
  return properties
    .filter((p) => p.is_active !== false && Boolean(p.salesforce_id?.trim()))
    .map((p) => p.salesforce_id!.trim());
}

/** Bookings pull scoped to the current property filter (SOQL location filter). */
const PropertyDelphiBookingsPull: React.FC<Props> = ({ properties, propertyCount, propertyLabel }) => {
  const { params, setParams } = useDelphiSyncBookingsSettings();
  const propertySalesforceIds = useMemo(() => eligiblePropertySalesforceIds(properties), [properties]);
  const { pull, isLoading, paramsSummary } = useDelphiBookingsPull({
    propertySalesforceIds,
    propertyLabel,
  });
  const { lastRun, recordRun } = useDelphiSyncLastRun('sync-today');
  const [done, setDone] = useState(false);

  const operation = DELPHI_SYNC_SECTIONS.find((s) => s.id === 'bookings')?.operations.find(
    (o) => o.id === 'sync-today',
  );

  const onPull = useCallback(async () => {
    if (propertySalesforceIds.length === 0) {
      return;
    }
    const outcome = await pull();
    if (!outcome) return;
    recordRun(formatBookingsResult(outcome.result));
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  }, [pull, propertySalesforceIds.length, recordRun]);

  if (!operation) return null;

  if (propertySalesforceIds.length === 0) {
    return (
      <p style={delphiSettingsHelpStyle}>
        No properties in scope have a Salesforce Id. Run portfolio property workbook sync under Settings →
        Delphi sync first.
      </p>
    );
  }

  return (
    <>
      <p style={delphiSettingsHelpStyle}>
        Pull bookings, events, line items, and BEO documents from Delphi for{' '}
        {propertyCount === 1 ? propertyLabel : `${propertyCount} properties in your filter`}. The Delphi query
        is limited to those hotel locations; shared pull settings below also apply to header sync and Settings →
        Delphi sync (portfolio-wide when no property scope is sent).
      </p>

      <div style={delphiSettingsCardStyle}>
        <h3 style={delphiSettingsSectionTitleStyle}>Pull parameters</h3>
        <DelphiSyncBookingsParamsForm state={params} onChange={setParams} />
      </div>

      <DelphiSyncOperationCard
        operation={operation}
        parametersSummary={paramsSummary || bookingsParamsSummary(params, propertyLabel)}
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

export default PropertyDelphiBookingsPull;
