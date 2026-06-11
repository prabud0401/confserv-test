import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Inbox, Table, Users, Calendar, FileText, Settings, Database, LayoutDashboard, UserCheck, Building2,
  Sun, Moon, SunMoon, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react';
import { useTheme, type Theme } from '@/contexts/ThemeContext';
import { STAFF_NAV_PANEL_WIDTH, SIDEBAR_COLLAPSE_BTN, SIDEBAR_FOOTER_HEIGHT, SIDEBAR_HEADER_HEIGHT, SIDEBAR_NAV_FONT_SIZE, SIDEBAR_NAV_ITEM_HEIGHT } from '@/components/shell/staffPanelLayout';
import UserAvatarMenu from './UserAvatarMenu';

/** Sidebar palette — driven by CSS vars per theme (light / mixed / dark). */
export const SB = {
  bg: 'var(--sb-bg)',
  hover: 'var(--sb-hover)',
  active: 'var(--sb-active)',
  text: 'var(--sb-text)',
  bright: 'var(--sb-bright)',
  white: 'var(--sb-white)',
  accent: 'var(--sb-accent)',
  section: 'var(--sb-section)',
  border: 'var(--sb-border)',
  green: 'var(--sb-green)',
  accentSoft: 'var(--sb-accent-soft)',
};

const ICON_MAP: Record<string, React.FC<{ size?: number; color?: string }>> = {
  Inbox, Table, Users, Calendar, FileText, Settings, Database, LayoutDashboard, UserCheck, Building2,
};

const THEME_META: Record<Theme, { label: string; Icon: React.FC<{ size?: number; color?: string }> }> = {
  light: { label: 'Light mode', Icon: Sun },
  mixed: { label: 'Mixed mode (dark sidebar)', Icon: SunMoon },
  dark: { label: 'Dark mode', Icon: Moon },
};

export type NavSectionItem = {
  k: string;
  label: string;
  ic: string;
  badge?: number;
};

export type NavSection = {
  label: string;
  items: NavSectionItem[];
};

export type AppSidebarProps = {
  basePath: string;
  sections: NavSection[];
  activeKeyFn?: (pathname: string) => string;
  navPathFn?: (itemKey: string) => string;
  footer?: React.ReactNode;
};

function defaultActiveKeyFn(basePath: string, sections: NavSection[]) {
  return (pathname: string): string => {
    const rel = pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
    for (const sec of sections) {
      for (const item of sec.items) {
        if (rel.startsWith(`/${item.k}`)) return item.k;
      }
    }
    return sections[0]?.items[0]?.k ?? '';
  };
}

function defaultNavPathFn(basePath: string) {
  return (itemKey: string): string => `${basePath}/${itemKey}`;
}

const AppSidebar: React.FC<AppSidebarProps> = ({
  basePath,
  sections,
  activeKeyFn,
  navPathFn,
  footer,
}) => {
  const { sidebarCollapsed: collapsed, toggleSidebar, theme, cycleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const w = collapsed ? 56 : STAFF_NAV_PANEL_WIDTH;
  const themeMeta = THEME_META[theme];
  const ThemeIcon = themeMeta.Icon;

  const getActiveKey = activeKeyFn ?? defaultActiveKeyFn(basePath, sections);
  const getNavPath = navPathFn ?? defaultNavPathFn(basePath);
  const activeKey = getActiveKey(location.pathname);

  return (
    <aside
      className="app-sidebar"
      style={{
        width: w,
        background: SB.bg,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'width .25s ease',
        position: 'relative',
        zIndex: 30,
      }}
    >
      {/* Logo + collapse */}
      <div
        style={{
          height: SIDEBAR_HEADER_HEIGHT,
          minHeight: SIDEBAR_HEADER_HEIGHT,
          maxHeight: SIDEBAR_HEADER_HEIGHT,
          boxSizing: 'border-box',
          padding: collapsed ? '0 8px' : '0 12px',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          justifyContent: collapsed ? 'center' : 'space-between',
          flexShrink: 0,
        }}
      >
        {!collapsed && (
          <div style={{ minWidth: 0 }}>
            <div className="app-sidebar-brand-title" style={{ color: SB.white }}>ConfServ</div>
            <div className="app-sidebar-brand-tagline" style={{ color: SB.section }}>Conference Services</div>
          </div>
        )}
        <button
          type="button"
          onClick={toggleSidebar}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: SIDEBAR_COLLAPSE_BTN,
            height: SIDEBAR_COLLAPSE_BTN,
            minWidth: SIDEBAR_COLLAPSE_BTN,
            minHeight: SIDEBAR_COLLAPSE_BTN,
            borderRadius: 6,
            border: 'none',
            background: SB.hover,
            cursor: 'pointer',
            flexShrink: 0,
            padding: 0,
          }}
        >
          {collapsed
            ? <PanelLeftOpen size={15} color={SB.text} />
            : <PanelLeftClose size={15} color={SB.text} />}
        </button>
      </div>

      {/* Nav */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {sections.map((sec, si) => (
          <div key={sec.label} style={{ marginBottom: si < sections.length - 1 ? 2 : 0 }}>
            {!collapsed && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px 5px' }}>
                <span style={{ font: '600 10px/1 var(--font-mono)', letterSpacing: '.14em', color: SB.section }}>{sec.label}</span>
                <span style={{ font: '400 10px/1 var(--font-mono)', color: SB.section }}>{sec.items.length}</span>
              </div>
            )}
            {collapsed && si > 0 && <div style={{ height: 1, background: SB.border, margin: '6px 12px' }} />}
            {sec.items.map((item) => {
              const on = item.k === activeKey;
              const Ic = ICON_MAP[item.ic];
              return (
                <button
                  key={item.k}
                  onClick={() => navigate(getNavPath(item.k))}
                  title={collapsed ? item.label : undefined}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', gap: collapsed ? 0 : 12, height: SIDEBAR_NAV_ITEM_HEIGHT, minHeight: SIDEBAR_NAV_ITEM_HEIGHT, maxHeight: SIDEBAR_NAV_ITEM_HEIGHT, padding: collapsed ? '0' : '0 20px', justifyContent: collapsed ? 'center' : 'flex-start', border: 'none', cursor: 'pointer', position: 'relative', background: on ? SB.active : 'transparent', color: on ? SB.white : SB.text, transition: 'background .15s', boxSizing: 'border-box' }}
                >
                  {on && <span style={{ position: 'absolute', left: 0, top: 6, bottom: 6, width: 3, borderRadius: '0 2px 2px 0', background: SB.accent }} />}
                  {Ic && <Ic size={16} color={on ? SB.accent : SB.text} />}
                  {!collapsed && <span style={{ font: `500 ${SIDEBAR_NAV_FONT_SIZE}px/1 var(--font-sans)`, flex: 1, textAlign: 'left' }}>{item.label}</span>}
                  {!collapsed && item.badge != null && (
                    <span style={{ font: '700 10px/1 var(--font-mono)', padding: '3px 7px', borderRadius: 999, background: SB.accent, color: '#fff', minWidth: 20, textAlign: 'center' }}>{item.badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Optional extra footer content (properties, profile, etc) */}
      {footer}

      {/* Status footer */}
      <div
        style={{
          height: SIDEBAR_FOOTER_HEIGHT,
          minHeight: SIDEBAR_FOOTER_HEIGHT,
          boxSizing: 'border-box',
          padding: collapsed ? '0 8px' : '0 14px',
          borderTop: `1px solid ${SB.border}`,
          display: 'flex',
          alignItems: 'center',
          gap: collapsed ? 0 : 8,
          justifyContent: collapsed ? 'center' : 'flex-start',
          flexShrink: 0,
          overflow: 'visible',
        }}
      >
        <UserAvatarMenu variant="sidebar" collapsed={collapsed} />
        {!collapsed ? (
          <>
            <span style={{ width: 7, height: 7, borderRadius: 999, background: SB.green, flexShrink: 0 }} />
            <span style={{ font: '500 11px/1 var(--font-sans)', color: SB.text, flex: 1 }}>Online</span>
            <button
              type="button"
              onClick={cycleTheme}
              title={`${themeMeta.label} — click to switch`}
              aria-label={`${themeMeta.label} — click to switch theme`}
              style={{ cursor: 'pointer', display: 'flex', background: 'none', border: 'none', padding: 0, flexShrink: 0 }}
            >
              <ThemeIcon size={14} color={SB.text} />
            </button>
          </>
        ) : null}
      </div>
    </aside>
  );
};

export default AppSidebar;
