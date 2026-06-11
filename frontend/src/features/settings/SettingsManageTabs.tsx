import React from 'react';
import { NavLink } from 'react-router-dom';
import type { SettingsNavItem } from './SettingsSidebar';

type Props = {
  tabs: SettingsNavItem[];
};

/** Top tabs for manage settings pages (Properties, Delphi Mapping, User Access, DB Tables). */
const SettingsManageTabs: React.FC<Props> = ({ tabs }) => {
  if (tabs.length === 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '8px 24px',
        borderBottom: '1px solid var(--admin-border)',
        background: 'var(--admin-surface)',
        flexShrink: 0,
        flexWrap: 'wrap',
      }}
    >
      {tabs.map((tab) => {
        const Ic = tab.icon;
        return (
          <NavLink
            key={tab.key}
            to={tab.to}
            end={tab.key !== 'properties'}
            style={({ isActive }) => ({
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 6,
              font: '500 12px/1 var(--font-sans)',
              textDecoration: 'none',
              color: isActive ? 'var(--accent-blue)' : 'var(--admin-text)',
              background: isActive ? 'rgba(74,158,255,.08)' : 'transparent',
              border: `1px solid ${isActive ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
            })}
          >
            <Ic size={14} />
            {tab.label}
          </NavLink>
        );
      })}
    </div>
  );
};

export default SettingsManageTabs;
