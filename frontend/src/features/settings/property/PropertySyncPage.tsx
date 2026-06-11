import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { DELPHI_SYNC_SECTIONS } from '@/features/delphiSync/catalog';
import { delphiTabButtonStyle, staffPanelBarStyle } from '@/features/delphiSync/settingsStyles';
import type { PropertySettingsOutletContext } from './propertySettingsContext';
import PropertyDelphiPropertyPull from './PropertyDelphiPropertyPull';
import PropertyDelphiCatalogPull from './PropertyDelphiCatalogPull';
import PropertyDelphiBookingsPull from './PropertyDelphiBookingsPull';
import { propertyHeaderLabel } from '@/lib/propertyScopeFilter';

const SYNC_TABS = DELPHI_SYNC_SECTIONS.map((s) => ({ id: s.id, label: s.label }));

const PropertySyncPage: React.FC = () => {
  const { scope } = useOutletContext<PropertySettingsOutletContext>();
  const [activeTab, setActiveTab] = useState('catalog');
  const scopeLabel = propertyHeaderLabel(
    scope.properties.map((p) => ({ name: p.property_name })),
    scope.selectedPropertyNames,
  );

  if (scope.properties.length === 0) {
    return (
      <p style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
        No properties in scope. Use the sidebar property filter to choose one or more hotels.
      </p>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <div style={{ ...staffPanelBarStyle('none'), padding: '0 0 12px', gap: 4 }}>
        {SYNC_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={delphiTabButtonStyle(activeTab === tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'property' ? (
        <PropertyDelphiPropertyPull properties={scope.properties} isAllProperties={scope.isAllProperties} />
      ) : null}
      {activeTab === 'catalog' ? <PropertyDelphiCatalogPull properties={scope.properties} /> : null}
      {activeTab === 'bookings' ? (
        <PropertyDelphiBookingsPull
          properties={scope.properties}
          propertyCount={scope.properties.length}
          propertyLabel={scopeLabel}
        />
      ) : null}
    </div>
  );
};

export default PropertySyncPage;
