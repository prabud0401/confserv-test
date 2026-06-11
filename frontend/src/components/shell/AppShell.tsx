import React from 'react';
import { Outlet } from 'react-router-dom';
import AppSidebar, { type NavSection, type AppSidebarProps } from './AppSidebar';
import AppHeader, { type AppHeaderProps } from './AppHeader';
import { AdminPropertyFilterProvider } from '@/contexts/AdminPropertyFilterContext';

export type AppShellProps = {
  sidebar: Omit<AppSidebarProps, 'basePath'>;
  header: Omit<AppHeaderProps, 'basePath'>;
  basePath: string;
};

const AppShell: React.FC<AppShellProps> = ({ sidebar, header, basePath }) => {
  return (
    <AdminPropertyFilterProvider>
      <div
        className="staff-shell"
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: 'var(--admin-bg)',
          color: 'var(--admin-text)',
          fontFamily: 'var(--font-sans)',
          overflow: 'hidden',
        }}
      >
        <AppSidebar basePath={basePath} {...sidebar} />
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minWidth: 0,
            minHeight: 0,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <AppHeader basePath={basePath} {...header} />
          <main
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <div className="app-shell-page">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </AdminPropertyFilterProvider>
  );
};

export { type NavSection };
export default AppShell;
