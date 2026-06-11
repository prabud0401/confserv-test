import type React from 'react';

/** Matches AppSidebar expanded width. */
export const STAFF_NAV_PANEL_WIDTH = 200;

/** Sidebar layout — fixed across all themes (colors only change). */
export const SIDEBAR_HEADER_HEIGHT = 52;
export const SIDEBAR_COLLAPSE_BTN = 28;
export const SIDEBAR_NAV_ITEM_HEIGHT = 38;
export const SIDEBAR_FOOTER_HEIGHT = 36;
export const SIDEBAR_LOGO_SIZE = 16;
export const SIDEBAR_TAGLINE_SIZE = 8;
export const SIDEBAR_NAV_FONT_SIZE = 13;

/** Standard horizontal bar height (headers, tab rows, action footers). */
export const STAFF_PANEL_BAR_HEIGHT = 48;

/** Shared height for AppHeader toolbar controls (filters, search, sync). */
export const HEADER_TOOLBAR_CONTROL_HEIGHT = 28;

const STAFF_SETTINGS_NAV_ITEM_HEIGHT = 32;

export const staffSettingsNavItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  height: STAFF_SETTINGS_NAV_ITEM_HEIGHT,
  minHeight: STAFF_SETTINGS_NAV_ITEM_HEIGHT,
  maxHeight: STAFF_SETTINGS_NAV_ITEM_HEIGHT,
  boxSizing: 'border-box',
  padding: '0 16px',
  font: '500 12px/12px var(--font-sans)',
  textDecoration: 'none',
};

export const staffNavPanelStyle: React.CSSProperties = {
  width: STAFF_NAV_PANEL_WIDTH,
  flexShrink: 0,
  borderRight: '1px solid var(--admin-border)',
  display: 'flex',
  flexDirection: 'column',
  background: 'var(--admin-surface)',
};

type BarEdge = 'top' | 'bottom' | 'both' | 'none';

export function staffPanelBarStyle(edge: BarEdge = 'bottom'): React.CSSProperties {
  return {
    minHeight: STAFF_PANEL_BAR_HEIGHT,
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    padding: '0 14px',
    background: 'var(--admin-surface)',
    flexShrink: 0,
    ...(edge === 'bottom' || edge === 'both' ? { borderBottom: '1px solid var(--admin-border)' } : {}),
    ...(edge === 'top' || edge === 'both' ? { borderTop: '1px solid var(--admin-border)' } : {}),
  };
}

export function staffPanelFooterBarStyle(): React.CSSProperties {
  return {
    ...staffPanelBarStyle('top'),
    justifyContent: 'flex-end',
    gap: 8,
  };
}
