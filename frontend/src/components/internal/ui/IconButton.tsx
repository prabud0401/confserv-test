import React from 'react';

type Props = {
  label: string;
  title?: string;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'default' | 'primary' | 'ghost';
  size?: 'sm' | 'md';
  children?: React.ReactNode;
};

const base = 'inline-flex items-center justify-center rounded-lg border-none cursor-pointer disabled:opacity-40 transition-colors';

const variants = {
  default: {
    background: 'var(--admin-bg)',
    color: 'var(--admin-dim)',
    border: '1px solid var(--admin-border)',
  },
  primary: {
    background: 'var(--accent-blue)',
    color: '#fff',
    border: 'none',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--admin-muted)',
    border: 'none',
  },
} as const;

const sizes = {
  sm: 'w-7 h-7 text-[13px]',
  md: 'w-8 h-8 text-[15px]',
};

export const IconButton: React.FC<Props> = ({
  label,
  title,
  onClick,
  disabled,
  variant = 'default',
  size = 'sm',
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`${base} ${sizes[size]}`}
    style={variants[variant]}
    title={title ?? label}
    aria-label={label}
  >
    {children}
  </button>
);
