import React from 'react';
import type { PropertySettingsScope } from './usePropertySettingsScope';

type Props = {
  scope: PropertySettingsScope;
};

/** Explains whether data is scoped to all properties or one hotel. */
const PropertyScopeBanner: React.FC<Props> = ({ scope }) => {
  if (scope.isSingleProperty && scope.singleProperty) return null;

  const count = scope.properties.length;
  const message = scope.isAllProperties
    ? `Showing ${count} ${count === 1 ? 'property' : 'properties'} from your portfolio. Select one property in the sidebar to edit a single hotel.`
    : `Showing ${count} selected properties. Select one property in the sidebar to edit a single hotel.`;

  return (
    <p
      style={{
        font: '400 11px/1.45 var(--font-sans)',
        color: 'var(--admin-muted)',
        margin: '0 0 14px',
        padding: '8px 10px',
        borderRadius: 6,
        background: 'var(--admin-bg)',
        border: '1px solid var(--admin-border)',
      }}
    >
      {message}
    </p>
  );
};

export default PropertyScopeBanner;
