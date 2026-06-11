import React from 'react';
import { Outlet } from 'react-router-dom';
import PropertyShellLayout from './PropertyShellLayout';
import { usePropertySettingsScope } from './usePropertySettingsScope';

const PropertySettingsLayout: React.FC = () => {
  const scope = usePropertySettingsScope();

  const body = (() => {
    if (scope.isLoading) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 120 }}>
          <span style={{ font: '500 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading properties…</span>
        </div>
      );
    }
    if (scope.properties.length === 0) {
      return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 120 }}>
          <span style={{ font: '500 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
            No properties in scope. Use the sidebar property filter to choose one or more hotels.
          </span>
        </div>
      );
    }
    return <Outlet context={{ scope }} />;
  })();

  return (
    <PropertyShellLayout>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, padding: 24 }}>
        {body}
      </div>
    </PropertyShellLayout>
  );
};

export default PropertySettingsLayout;
