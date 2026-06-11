import React, { useCallback, useState } from 'react';
import { usePullTemplatesForPropertyMutation } from '@/services/bookingEventsApi';
import type { ConfservPropertyRow } from '@/types/bookingMirror';
import { apiErrorMessage, notifyError, notifySuccess } from '@/lib/notify';
import { DELPHI_SYNC_SECTIONS, type DelphiSyncOperation } from '@/features/delphiSync/catalog';
import { formatCatalogResult } from '@/features/delphiSync/resultFormatters';
import { useDelphiSyncLastRun } from '@/features/delphiSync/hooks/useDelphiSyncLastRun';
import DelphiSyncOperationCard from '@/features/delphiSync/components/DelphiSyncOperationCard';
import DelphiSyncPullNowButton from '@/features/delphiSync/components/DelphiSyncPullNowButton';
import { delphiSettingsHelpStyle } from '@/features/delphiSync/settingsStyles';

type Props = {
  properties: ConfservPropertyRow[];
};

function eligible(properties: ConfservPropertyRow[]): ConfservPropertyRow[] {
  return properties.filter((p) => p.is_active !== false && Boolean(p.salesforce_id?.trim()));
}

/** Delphi sync tab — one operation card per eligible property. */
const PropertyDelphiCatalogPull: React.FC<Props> = ({ properties }) => {
  const operation = DELPHI_SYNC_SECTIONS.find((s) => s.id === 'catalog')?.operations.find(
    (o) => o.id === 'pull-templates',
  );
  const eligibleProps = eligible(properties);

  if (!operation) return null;

  if (eligibleProps.length === 0) {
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
        Pull Delphi catalog (templates, items, document sections, and revenue classes) for each hotel in
        your current property filter. Also refreshes the Location workbook row for that property.
      </p>
      {eligibleProps.map((property) => (
        <PropertyCatalogPullCard key={property.id} property={property} operation={operation} />
      ))}
    </>
  );
};

type CardProps = {
  property: ConfservPropertyRow;
  operation: DelphiSyncOperation;
};

const PropertyCatalogPullCard: React.FC<CardProps> = ({ property, operation }) => {
  const [pullTemplates, { isLoading }] = usePullTemplatesForPropertyMutation();
  const { lastRun, recordRun } = useDelphiSyncLastRun('pull-templates', property.id);
  const [done, setDone] = useState(false);

  const onPull = useCallback(async () => {
    try {
      const r = await pullTemplates(property.id).unwrap();
      const summary = formatCatalogResult(r);
      recordRun(summary);
      notifySuccess(`${property.property_name}: ${summary}`);
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } catch (e) {
      notifyError(apiErrorMessage(e, `Catalog pull failed for ${property.property_name}`));
    }
  }, [property.id, property.property_name, pullTemplates, recordRun]);

  return (
    <DelphiSyncOperationCard
      operation={operation}
      parametersSummary={`${property.property_name} · Property id ${property.id}`}
      lastRun={lastRun}
      actions={
        <DelphiSyncPullNowButton
          onClick={() => void onPull()}
          isLoading={isLoading}
          done={done}
        />
      }
    />
  );
};

export default PropertyDelphiCatalogPull;
