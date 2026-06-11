import React from 'react';
import { NavLink } from 'react-router-dom';
import { buildStaffSettingsNav } from './settingsNav';
import { staffNavPanelStyle } from '@/components/shell/staffPanelLayout';

export type SettingsNavItem = {
  key: string;
  label: string;
  icon: React.FC<{ size?: number }>;
  to: string;
  soon?: boolean;
};

type Props = {
  items?: SettingsNavItem[];
};

const SettingsSidebar: React.FC<Props> = ({ items }) => {
  const nav = items ?? buildStaffSettingsNav('');
  return (
  <div className="staff-settings-nav" style={{ ...staffNavPanelStyle, padding: '0 0 8px' }}>
    <div className="staff-settings-nav-label" style={{ borderBottom: '1px solid var(--admin-border)' }}>
      Settings
    </div>
    {nav.map((item) => {
      const Ic = item.icon;
      if (item.soon) {
        return (
          <div
            key={item.key}
            className="staff-settings-nav-item"
            style={{
              color: 'var(--admin-dim)',
              opacity: 0.5,
              cursor: 'default',
            }}
          >
            <Ic size={14} />
            <span style={{ flex: 1 }}>{item.label}</span>
            <span
              style={{
                font: '600 7px/7px var(--font-mono)',
                letterSpacing: '.08em',
                textTransform: 'uppercase',
                color: 'var(--admin-dim)',
                background: 'var(--admin-bg)',
                padding: '2px 5px',
                borderRadius: 3,
              }}
            >
              Soon
            </span>
          </div>
        );
      }
      return (
        <NavLink
          key={item.key}
          to={item.to}
          end={item.key === 'delphi-sync'}
          className="staff-settings-nav-item"
          style={({ isActive }) => ({
            color: isActive ? 'var(--accent-blue)' : 'var(--admin-text)',
            background: isActive ? 'rgba(74,158,255,.08)' : 'transparent',
            borderRight: isActive ? '2px solid var(--accent-blue)' : '2px solid transparent',
            transition: 'background .12s',
          })}
        >
          <Ic size={14} />
          <span>{item.label}</span>
        </NavLink>
      );
    })}
  </div>
  );
};

export default SettingsSidebar;
