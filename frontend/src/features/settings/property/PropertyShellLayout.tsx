import React, { useMemo } from 'react';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import PropertySidebar from './PropertySidebar';
import { buildPropertyNav } from './propertyNav';

type Props = {
  children: React.ReactNode;
};

/** Property workspace chrome: inner left nav (Overview, Catalog items, …) + content. */
const PropertyShellLayout: React.FC<Props> = ({ children }) => {
  const { basePath } = useStaffPrefix();
  const items = useMemo(() => buildPropertyNav(basePath), [basePath]);

  return (
    <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
      <PropertySidebar items={items} />
      <div style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {children}
      </div>
    </div>
  );
};

export default PropertyShellLayout;
