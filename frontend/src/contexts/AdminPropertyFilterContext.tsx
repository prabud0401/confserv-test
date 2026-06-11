import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useListBookingJobsQueueQuery } from '@/services/bookingEventsApi';
import { hidePropertyColumnInList as computeHidePropertyColumnInList } from '@/lib/propertyColumnVisibility';
import type { RootState } from '@/store';

type PropertyEntry = { name: string; count?: number };

type Ctx = {
  properties: PropertyEntry[];
  /** Selected names; empty = all properties in scope */
  selectedPropertyNames: string[];
  toggleProperty: (name: string) => void;
  clearPropertySelection: () => void;
  /** First selected, or '' when none / multiple */
  activeProperty: string;
  /** Legacy single-select: sets one property or clears */
  setActiveProperty: (name: string) => void;
  showAllOption: boolean;
  compact: boolean;
  allowedPropertyNames: string[];
  isPropertyScoped: boolean;
  hidePropertyColumn: boolean;
  /** Bookings list: hide when RBAC single-property or exactly one sidebar property selected */
  hidePropertyColumnInList: boolean;
};

const AdminPropertyFilterContext = createContext<Ctx>({
  properties: [],
  selectedPropertyNames: [],
  toggleProperty: () => {},
  clearPropertySelection: () => {},
  activeProperty: '',
  setActiveProperty: () => {},
  showAllOption: true,
  compact: false,
  allowedPropertyNames: [],
  isPropertyScoped: false,
  hidePropertyColumn: false,
  hidePropertyColumnInList: false,
});

export const useAdminPropertyFilter = () => useContext(AdminPropertyFilterContext);

export const AdminPropertyFilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const profile = useSelector((s: RootState) => s.user.profile);
  const { data: jobs = [] } = useListBookingJobsQueueQuery();
  const [selectedPropertyNames, setSelectedPropertyNames] = useState<string[]>([]);

  const jobCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const j of jobs) {
      const n = j.property_name || 'Unknown';
      map[n] = (map[n] || 0) + 1;
    }
    return map;
  }, [jobs]);

  const userProps = profile?.properties ?? [];
  const portfolioWide = Boolean(profile?.portfolio_wide);
  const hidePropertyColumn = !portfolioWide && userProps.length === 1;
  const hidePropertyColumnInList = computeHidePropertyColumnInList(
    hidePropertyColumn,
    selectedPropertyNames,
  );

  const { properties, showAllOption, compact, allowedPropertyNames, isPropertyScoped } = useMemo(() => {
    if (portfolioWide) {
      const list = Object.entries(jobCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name));
      return {
        properties: list,
        showAllOption: true,
        compact: false,
        allowedPropertyNames: [] as string[],
        isPropertyScoped: false,
      };
    }

    if (userProps.length > 0) {
      const names = userProps.map((p) => p.name);
      const list = names
        .map((name) => ({ name, count: jobCounts[name] }))
        .sort((a, b) => a.name.localeCompare(b.name));
      const few = list.length <= 2;
      return {
        properties: list,
        showAllOption: list.length > 2,
        compact: few,
        allowedPropertyNames: names,
        isPropertyScoped: true,
      };
    }

    return {
      properties: [] as PropertyEntry[],
      showAllOption: false,
      compact: true,
      allowedPropertyNames: [] as string[],
      isPropertyScoped: true,
    };
  }, [portfolioWide, userProps, jobCounts]);

  const toggleProperty = useCallback((name: string) => {
    setSelectedPropertyNames((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  }, []);

  const clearPropertySelection = useCallback(() => setSelectedPropertyNames([]), []);

  const setActiveProperty = useCallback((name: string) => {
    setSelectedPropertyNames(name ? [name] : []);
  }, []);

  const activeProperty =
    selectedPropertyNames.length === 1 ? selectedPropertyNames[0] : '';

  useEffect(() => {
    if (!isPropertyScoped) return;
    if (properties.length === 1 && selectedPropertyNames.length === 0) {
      setSelectedPropertyNames([properties[0].name]);
    }
  }, [isPropertyScoped, properties, selectedPropertyNames.length]);

  const value = useMemo(
    () => ({
      properties,
      selectedPropertyNames,
      toggleProperty,
      clearPropertySelection,
      activeProperty,
      setActiveProperty,
      showAllOption,
      compact,
      allowedPropertyNames,
      isPropertyScoped,
      hidePropertyColumn,
      hidePropertyColumnInList,
    }),
    [
      properties,
      selectedPropertyNames,
      toggleProperty,
      clearPropertySelection,
      activeProperty,
      setActiveProperty,
      showAllOption,
      compact,
      allowedPropertyNames,
      isPropertyScoped,
      hidePropertyColumn,
      hidePropertyColumnInList,
    ],
  );

  return (
    <AdminPropertyFilterContext.Provider value={value}>
      {children}
    </AdminPropertyFilterContext.Provider>
  );
};
