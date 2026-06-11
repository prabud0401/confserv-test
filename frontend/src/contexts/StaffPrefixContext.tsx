import React, { createContext, useContext, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import type { RootState } from '@/store';

type StaffPrefixCtx = {
  /** URL prefix from route param, e.g. 'cs', 'admin', 'super-user'. */
  prefix: string;
  /** Absolute base path, e.g. '/cs', '/super-user'. */
  basePath: string;
  /** User permission keys. */
  permissionKeys: string[];
};

const Ctx = createContext<StaffPrefixCtx>({
  prefix: '',
  basePath: '/',
  permissionKeys: [],
});

export const StaffPrefixProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { prefix: routePrefix } = useParams<{ prefix: string }>();
  const profile = useSelector((s: RootState) => s.user.profile);
  const value = useMemo<StaffPrefixCtx>(() => {
    const prefix = routePrefix || profile?.url_prefix || '';
    return {
      prefix,
      basePath: `/${prefix}`,
      permissionKeys: profile?.permission_keys ?? [],
    };
  }, [routePrefix, profile]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export function useStaffPrefix(): StaffPrefixCtx {
  return useContext(Ctx);
}
