import type React from 'react';
import { staffPanelBarStyle, staffPanelFooterBarStyle } from '@/components/shell/staffPanelLayout';

export const delphiSettingsInputStyle: React.CSSProperties = {
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  borderRadius: 6,
  font: '400 12px/1 var(--font-sans)',
  padding: '6px 10px',
  boxSizing: 'border-box',
};

export const delphiSettingsLabelStyle: React.CSSProperties = {
  display: 'block',
  font: '600 9px/1 var(--font-mono)',
  letterSpacing: '.1em',
  textTransform: 'uppercase',
  color: 'var(--admin-dim)',
  marginBottom: 4,
};

export const delphiSettingsCardStyle: React.CSSProperties = {
  background: 'var(--admin-surface)',
  border: '1px solid var(--admin-border)',
  borderRadius: 10,
  padding: 16,
  marginBottom: 12,
};

export const delphiSettingsHelpStyle: React.CSSProperties = {
  font: '400 12px/1.5 var(--font-sans)',
  color: 'var(--admin-muted)',
  margin: '0 0 16px',
};

export const delphiSettingsSectionTitleStyle: React.CSSProperties = {
  font: '600 13px/1 var(--font-sans)',
  color: 'var(--admin-text)',
  margin: '0 0 12px',
};

export const delphiScopeBadgeStyle: React.CSSProperties = {
  font: '600 8px/1 var(--font-mono)',
  letterSpacing: '.06em',
  textTransform: 'uppercase',
  padding: '2px 6px',
  borderRadius: 3,
  background: 'var(--admin-bg)',
  color: 'var(--admin-muted)',
  border: '1px solid var(--admin-border)',
};

export function delphiTabButtonStyle(active: boolean): React.CSSProperties {
  return {
    font: '500 12px/1 var(--font-sans)',
    padding: '6px 14px',
    borderRadius: 6,
    border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
    background: active ? 'rgba(74,158,255,.10)' : 'var(--admin-bg)',
    color: active ? 'var(--accent-blue)' : 'var(--admin-text)',
    cursor: 'pointer',
  };
}

export function delphiPresetButtonStyle(active: boolean): React.CSSProperties {
  return {
    font: '500 11px/1 var(--font-sans)',
    padding: '5px 10px',
    borderRadius: 6,
    border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
    background: active ? 'rgba(74,158,255,.10)' : 'var(--admin-bg)',
    color: active ? 'var(--accent-blue)' : 'var(--admin-muted)',
    cursor: 'pointer',
  };
}

export const delphiPrimaryButtonStyle: React.CSSProperties = {
  background: 'var(--accent-blue)',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  font: '500 11px/1 var(--font-sans)',
  padding: '8px 14px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
};

export { staffPanelBarStyle, staffPanelFooterBarStyle };
