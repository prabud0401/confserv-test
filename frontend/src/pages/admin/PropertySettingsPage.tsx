import React from 'react';

import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import PropertySettingsLayout from '@/features/settings/property/PropertySettingsLayout';

import PropertySettingsOverviewPage from '@/features/settings/property/PropertySettingsOverviewPage';

import PropertyCatalogPage from '@/features/settings/property/PropertyCatalogPage';
import PropertySyncPage from '@/features/settings/property/PropertySyncPage';



const LegacyPropertyCatalogRedirect: React.FC = () => {

  const { pathname } = useLocation();

  const catalogPath = pathname

    .replace(/\/catalog-items\/?$/, '/catalog')

    .replace(/\/sections\/?$/, '/catalog')

    .replace(/\/merge-items\/?$/, '/catalog');

  return <Navigate to={catalogPath} replace />;

};



const PropertySettingsPage: React.FC = () => (

  <Routes>

    <Route element={<PropertySettingsLayout />}>

      <Route index element={<PropertySettingsOverviewPage />} />

      <Route path="catalog" element={<PropertyCatalogPage />} />
      <Route path="sync" element={<PropertySyncPage />} />

      <Route path="catalog-items" element={<LegacyPropertyCatalogRedirect />} />

      <Route path="sections" element={<LegacyPropertyCatalogRedirect />} />

      <Route path="merge-items" element={<LegacyPropertyCatalogRedirect />} />

    </Route>

  </Routes>

);



export default PropertySettingsPage;

