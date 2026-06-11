import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

/** light = full light · mixed = dark sidebar + light content · dark = full dark */
export type Theme = 'light' | 'mixed' | 'dark';
type CardDensity = 'comfortable' | 'compact';

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  cycleTheme: () => void;
  /** @deprecated use cycleTheme */
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  toggleSidebar: () => void;
  cardDensity: CardDensity;
  setCardDensity: (d: CardDensity) => void;
}

const STORAGE_KEY = 'cs-proto-theme';
const STORAGE_SIDEBAR = 'cs-proto-sidebar-collapsed';
const THEME_MIGRATION_KEY = 'cs-proto-theme-migrated-v2';

const THEME_CYCLE: Theme[] = ['light', 'mixed', 'dark'];

function getInitialSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(STORAGE_SIDEBAR) === '1';
  } catch { /* ignore */ }
  return false;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'mixed',
  setTheme: () => {},
  cycleTheme: () => {},
  toggleTheme: () => {},
  sidebarCollapsed: false,
  setSidebarCollapsed: () => {},
  toggleSidebar: () => {},
  cardDensity: 'comfortable',
  setCardDensity: () => {},
});

export const useTheme = () => useContext(ThemeContext);

function getInitialTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const migrated = localStorage.getItem(THEME_MIGRATION_KEY);
    // Legacy: old builds stored "light" for dark-sidebar + light-content (now "mixed").
    if (!migrated && stored === 'light') {
      localStorage.setItem(STORAGE_KEY, 'mixed');
      localStorage.setItem(THEME_MIGRATION_KEY, '1');
      return 'mixed';
    }
    if (stored === 'light' || stored === 'mixed' || stored === 'dark') return stored;
  } catch { /* ignore */ }
  return 'mixed';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(getInitialSidebarCollapsed);
  const [cardDensity, setCardDensity] = useState<CardDensity>('comfortable');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_SIDEBAR, sidebarCollapsed ? '1' : '0'); } catch { /* ignore */ }
  }, [sidebarCollapsed]);

  const cycleTheme = useCallback(() => {
    setTheme((prev) => {
      const idx = THEME_CYCLE.indexOf(prev);
      return THEME_CYCLE[(idx + 1) % THEME_CYCLE.length];
    });
  }, []);

  const toggleTheme = cycleTheme;

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed(prev => !prev);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, cycleTheme, toggleTheme, sidebarCollapsed, setSidebarCollapsed, toggleSidebar, cardDensity, setCardDensity }}>
      {children}
    </ThemeContext.Provider>
  );
};
