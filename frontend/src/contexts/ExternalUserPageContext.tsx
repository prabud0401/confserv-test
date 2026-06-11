import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

type ExternalUserPageContextValue = {
  detailLabel: string | null;
  setDetailLabel: (label: string | null) => void;
};

const ExternalUserPageContext = createContext<ExternalUserPageContextValue | null>(null);

export function ExternalUserPageProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const [detailLabel, setDetailLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!/\/(?:user-approvals|clients)\/\d+/.test(pathname)) {
      setDetailLabel(null);
    }
  }, [pathname]);

  const value = useMemo(
    () => ({ detailLabel, setDetailLabel }),
    [detailLabel],
  );

  return (
    <ExternalUserPageContext.Provider value={value}>{children}</ExternalUserPageContext.Provider>
  );
}

export function useExternalUserPage(): ExternalUserPageContextValue {
  const ctx = useContext(ExternalUserPageContext);
  if (!ctx) {
    return { detailLabel: null, setDetailLabel: () => {} };
  }
  return ctx;
}
