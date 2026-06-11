import type React from 'react';

type Options = {
  highlighted?: boolean;
  active?: boolean;
  disabled?: boolean;
};

export function sectionToolbarIconButtonStyle({
  highlighted = false,
  active = false,
  disabled = false,
}: Options = {}): React.CSSProperties {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
    padding: 0,
    borderRadius: 9999,
    background: active ? 'var(--charcoal)' : 'transparent',
    border: '1px solid var(--admin-border)',
    color: active ? '#fff' : highlighted ? 'var(--accent-blue)' : 'var(--admin-dim)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.55 : 1,
    flexShrink: 0,
    position: 'relative',
  };
}
