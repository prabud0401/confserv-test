import type React from 'react';
import { staffPanelBarStyle } from '@/components/shell/staffPanelLayout';

export const propertySettingsHelpStyle: React.CSSProperties = {
  font: '400 12px/1.5 var(--font-sans)',
  color: 'var(--admin-muted)',
  margin: '0 0 16px',
};

export const propertySettingsCardStyle: React.CSSProperties = {
  background: 'var(--admin-surface)',
  border: '1px solid var(--admin-border)',
  borderRadius: 10,
  padding: 16,
  marginBottom: 12,
};

export function propertySettingsTabStyle(active: boolean): React.CSSProperties {
  return {
    font: '500 12px/1 var(--font-sans)',
    padding: '6px 14px',
    borderRadius: 6,
    border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
    background: active ? 'rgba(74,158,255,.10)' : 'var(--admin-bg)',
    color: active ? 'var(--accent-blue)' : 'var(--admin-text)',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
  };
}

export { staffPanelBarStyle };
