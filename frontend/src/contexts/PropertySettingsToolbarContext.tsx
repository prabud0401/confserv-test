import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

type PropertySettingsToolbarContextValue = {
  showToolbar: boolean;
  search: string;
  setSearch: (q: string) => void;
  searchPlaceholder: string;
  statsLabel: string | null;
  setStatsLabel: (label: string | null) => void;
};

const PropertySettingsToolbarContext = createContext<PropertySettingsToolbarContextValue | null>(null);

function propertyToolbarRoute(pathname: string): 'catalog' | null {
  if (/\/property\/catalog/.test(pathname)) return 'catalog';
  if (/\/property\/(catalog-items|sections|merge-items)/.test(pathname)) return 'catalog';
  return null;
}

export function PropertySettingsToolbarProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const route = propertyToolbarRoute(pathname);
  const showToolbar = route != null;

  const [search, setSearch] = useState('');
  const [statsLabel, setStatsLabel] = useState<string | null>(null);

  useEffect(() => {
    setSearch('');
    setStatsLabel(null);
  }, [pathname]);

  const searchPlaceholder =
    route === 'catalog' ? 'Search catalog…' : '';

  const value = useMemo(
    () => ({
      showToolbar,
      search,
      setSearch,
      searchPlaceholder,
      statsLabel,
      setStatsLabel,
    }),
    [showToolbar, search, searchPlaceholder, statsLabel],
  );

  return (
    <PropertySettingsToolbarContext.Provider value={value}>
      {children}
    </PropertySettingsToolbarContext.Provider>
  );
}

export function usePropertySettingsToolbar(): PropertySettingsToolbarContextValue {
  const ctx = useContext(PropertySettingsToolbarContext);
  if (!ctx) {
    return {
      showToolbar: false,
      search: '',
      setSearch: () => {},
      searchPlaceholder: '',
      statsLabel: null,
      setStatsLabel: () => {},
    };
  }
  return ctx;
}
