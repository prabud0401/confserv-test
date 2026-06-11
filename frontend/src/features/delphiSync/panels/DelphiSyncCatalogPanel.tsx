import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { usePullTemplatesForPropertyMutation } from '@/services/bookingEventsApi';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { apiErrorMessage, notifyError, notifySuccess } from '@/lib/notify';
import { DELPHI_SYNC_SECTIONS } from '../catalog';
import { formatCatalogResult } from '../resultFormatters';
import { useEligibleDelphiProperties } from '../hooks/useEligibleDelphiProperties';
import { useDelphiSyncLastRun } from '../hooks/useDelphiSyncLastRun';
import DelphiSyncOperationCard from '../components/DelphiSyncOperationCard';
import DelphiSyncPropertySelect from '../components/DelphiSyncPropertySelect';
import DelphiSyncPullNowButton from '../components/DelphiSyncPullNowButton';
import { delphiSettingsCardStyle, delphiSettingsHelpStyle, delphiSettingsSectionTitleStyle } from '../settingsStyles';

type Props = {
  /** Override sidebar property name → initial selection */
  initialPropertyId?: number | null;
};

const DelphiSyncCatalogPanel: React.FC<Props> = ({ initialPropertyId = null }) => {
  const { eligible, isLoading: propsLoading } = useEligibleDelphiProperties();
  const { activeProperty } = useAdminPropertyFilter();
  const [propertyId, setPropertyId] = useState<number | null>(initialPropertyId);
  const [pullTemplates, { isLoading }] = usePullTemplatesForPropertyMutation();
  const { lastRun, recordRun } = useDelphiSyncLastRun('pull-templates', propertyId ?? undefined);
  const [done, setDone] = useState(false);

  const operation = useMemo(
    () => DELPHI_SYNC_SECTIONS.find((s) => s.id === 'catalog')?.operations.find((o) => o.id === 'pull-templates'),
    [],
  );

  useEffect(() => {
    if (eligible.length === 0) return;
    setPropertyId((current) => {
      if (current != null && eligible.some((p) => p.id === current)) return current;
      if (initialPropertyId != null && eligible.some((p) => p.id === initialPropertyId)) {
        return initialPropertyId;
      }
      const byName = activeProperty
        ? eligible.find((p) => p.property_name === activeProperty)
        : undefined;
      return byName?.id ?? eligible[0].id;
    });
  }, [eligible, activeProperty, initialPropertyId]);

  const onPull = useCallback(async () => {
    if (propertyId == null || !operation) return;
    try {
      const r = await pullTemplates(propertyId).unwrap();
      const summary = formatCatalogResult(r);
      recordRun(summary);
      notifySuccess(summary);
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } catch (e) {
      notifyError(apiErrorMessage(e, 'Property catalog pull failed'));
    }
  }, [propertyId, operation, pullTemplates, recordRun]);

  if (!operation) return null;

  const canPull = propertyId != null && !propsLoading;
  const selectedName = eligible.find((p) => p.id === propertyId)?.property_name;

  return (
    <>
      <p style={delphiSettingsHelpStyle}>
        Pull Delphi catalog templates for one hotel at a time. Only active properties with a Salesforce Id
        appear in the list.
      </p>

      <div style={delphiSettingsCardStyle}>
        <h3 style={delphiSettingsSectionTitleStyle}>Property</h3>
        <DelphiSyncPropertySelect
          properties={eligible}
          value={propertyId}
          onChange={setPropertyId}
          disabled={propsLoading || eligible.length === 0}
        />
      </div>

      <DelphiSyncOperationCard
        operation={operation}
        parametersSummary={
          selectedName
            ? `${selectedName} · Property id ${propertyId}`
            : 'Select a property with Salesforce Id'
        }
        lastRun={lastRun}
        actions={
          <DelphiSyncPullNowButton
            onClick={() => void onPull()}
            isLoading={isLoading}
            disabled={!canPull}
            done={done}
          />
        }
      />
    </>
  );
};

export default DelphiSyncCatalogPanel;
