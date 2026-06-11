import React from 'react';
import { Check } from 'lucide-react';

/* ── PortalCard ─────────────────────────────────────────────── */

interface PortalCardProps {
  title?: string;
  eyebrow?: string;
  children: React.ReactNode;
  padding?: number;
  accent?: string;
}

export const PortalCard: React.FC<PortalCardProps> = ({
  title,
  eyebrow,
  children,
  padding = 24,
  accent,
}) => (
  <div
    style={{
      backgroundColor: 'var(--admin-surface)',
      borderRadius: 12,
      border: '1px solid var(--admin-border)',
      boxShadow: 'var(--shadow-sm)',
      padding,
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      ...(accent ? { borderTop: `3px solid ${accent}` } : {}),
    }}
  >
    {eyebrow && (
      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: 9, textTransform: 'uppercase', letterSpacing: '.08em', color: '#3b82f6', lineHeight: 1 }}>
        {eyebrow}
      </span>
    )}
    {title && (
      <span style={{ fontWeight: 600, fontSize: 17, color: 'var(--admin-text)', lineHeight: 1.3 }}>
        {title}
      </span>
    )}
    {children}
  </div>
);

/* ── PortalChip ─────────────────────────────────────────────── */

interface PortalChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export const PortalChip: React.FC<PortalChipProps> = ({ label, active = false, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '7px 14px',
      borderRadius: 7,
      border: `1px solid ${active ? '#4a9eff' : 'var(--admin-border)'}`,
      backgroundColor: active ? '#eef4ff' : 'var(--admin-surface)',
      color: active ? '#1e40af' : 'var(--admin-text)',
      fontFamily: 'var(--font-sans)',
      fontWeight: active ? 600 : 500,
      fontSize: 12,
      lineHeight: 1,
      cursor: 'pointer',
      transition: 'all .15s ease',
      outline: 'none',
    }}
  >
    {active && <Check size={12} strokeWidth={2.5} />}
    {label}
  </button>
);

/* ── PortalBtn ──────────────────────────────────────────────── */

type BtnVariant = 'primary' | 'outline' | 'ghost';

interface PortalBtnProps {
  variant?: BtnVariant;
  children: React.ReactNode;
  onClick?: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
}

const BTN_STYLES: Record<BtnVariant, React.CSSProperties> = {
  primary: { backgroundColor: '#32373F', color: '#ffffff', border: '1px solid #32373F' },
  outline: { backgroundColor: 'transparent', color: 'var(--admin-text)', border: '1px solid var(--admin-border)' },
  ghost: { backgroundColor: 'transparent', color: 'var(--admin-dim)', border: '1px solid transparent' },
};

export const PortalBtn: React.FC<PortalBtnProps> = ({
  variant = 'primary',
  children,
  onClick,
  icon,
  disabled = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: '10px 24px',
      borderRadius: 7,
      fontFamily: 'var(--font-sans)',
      fontWeight: 600,
      fontSize: 13,
      lineHeight: 1,
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.5 : 1,
      transition: 'all .15s ease',
      outline: 'none',
      whiteSpace: 'nowrap',
      ...BTN_STYLES[variant],
    }}
  >
    {icon}
    {children}
  </button>
);

/* ── PortalStepper ──────────────────────────────────────────── */

interface PortalStepperProps {
  steps: string[];
  current: number;
}

export const PortalStepper: React.FC<PortalStepperProps> = ({ steps, current }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, padding: '16px 0' }}>
    {steps.map((label, i) => {
      const done = i < current;
      const active = i === current;
      const circleColor = done ? '#16a34a' : active ? '#4a9eff' : '#d1d5db';
      const textColor = done ? '#16a34a' : active ? '#4a9eff' : '#9ca3af';
      return (
        <React.Fragment key={label}>
          {i > 0 && (
            <div style={{ width: 48, height: 2, backgroundColor: done ? '#16a34a' : '#e5e7eb', borderRadius: 1 }} />
          )}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                width: 28, height: 28, borderRadius: '50%', backgroundColor: circleColor,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: done || active ? '#ffffff' : '#9ca3af',
                fontWeight: 600, fontSize: 12, lineHeight: 1,
              }}
            >
              {done ? <Check size={14} strokeWidth={2.5} color="#ffffff" /> : i + 1}
            </div>
            <span style={{ fontWeight: active ? 600 : 400, fontSize: 11, color: textColor, lineHeight: 1, whiteSpace: 'nowrap' }}>
              {label}
            </span>
          </div>
        </React.Fragment>
      );
    })}
  </div>
);

/* ── PortalTabs ─────────────────────────────────────────────── */

interface PortalTabsProps {
  tabs: string[];
  activeIndex: number;
  onChange: (index: number) => void;
}

export const PortalTabs: React.FC<PortalTabsProps> = ({ tabs, activeIndex, onChange }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2, padding: 4, borderRadius: 9999, backgroundColor: 'var(--admin-bg)' }}>
    {tabs.map((label, i) => {
      const active = i === activeIndex;
      return (
        <button
          key={label}
          type="button"
          onClick={() => onChange(i)}
          style={{
            padding: '7px 16px',
            borderRadius: 9999,
            border: 'none',
            backgroundColor: active ? 'var(--admin-surface)' : 'transparent',
            boxShadow: active ? '0 1px 3px rgba(0,0,0,.08)' : 'none',
            color: active ? 'var(--admin-text)' : 'var(--admin-muted)',
            fontFamily: 'var(--font-sans)',
            fontWeight: active ? 600 : 500,
            fontSize: 12,
            lineHeight: 1,
            cursor: 'pointer',
            transition: 'all .15s ease',
            outline: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </button>
      );
    })}
  </div>
);

/* ── Autosave indicator ─────────────────────────────────────── */

type AutosaveState = 'saving' | 'saved' | 'error';

const AUTOSAVE_MAP: Record<AutosaveState, { color: string; text: string }> = {
  saving: { color: '#9ca3af', text: 'Saving\u2026' },
  saved: { color: '#16a34a', text: 'Auto-saved' },
  error: { color: '#dc2626', text: 'Connection lost' },
};

export const Autosave: React.FC<{ state: AutosaveState }> = ({ state }) => {
  const s = AUTOSAVE_MAP[state];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500, fontSize: 12, color: s.color, lineHeight: 1 }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: s.color, flexShrink: 0 }} />
      {s.text}
    </span>
  );
};

/* ── ConfBadge (portal version) ─────────────────────────────── */

const CONF_COLORS: Record<string, { bg: string; fg: string; label: string }> = {
  high: { bg: '#d1fae5', fg: '#059669', label: 'AI \u2713' },
  low: { bg: '#fef3c7', fg: '#d97706', label: 'REVIEW' },
  manual: { bg: '#f3f4f6', fg: '#6b7280', label: 'MANUAL' },
  delphi: { bg: '#e0e7ff', fg: '#4338ca', label: 'DELPHI' },
  ai: { bg: '#dbeafe', fg: '#2563eb', label: 'AI' },
  review: { bg: '#fef3c7', fg: '#d97706', label: 'REVIEW' },
};

export const ConfBadge: React.FC<{ level: string }> = ({ level }) => {
  const c = CONF_COLORS[level] || CONF_COLORS.manual;
  return (
    <span style={{ padding: '3px 8px', borderRadius: 4, backgroundColor: c.bg, color: c.fg, fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 9, textTransform: 'uppercase', letterSpacing: '.04em', lineHeight: 1, whiteSpace: 'nowrap' }}>
      {c.label}
    </span>
  );
};
