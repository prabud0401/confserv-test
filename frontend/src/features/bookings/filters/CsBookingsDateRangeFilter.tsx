import React from 'react';
import { addDays, formatUSDateShort, ymdLocal } from '@/lib/dateFormat';
import type { ArrivalDateRange } from './csBookingsFilterUtils';

type Props = {
  range: ArrivalDateRange;
  onChange: (range: ArrivalDateRange) => void;
  variant?: 'inline' | 'pill';
};

const inputStyle: React.CSSProperties = {
  height: 26,
  boxSizing: 'border-box',
  padding: '0 8px',
  borderRadius: 5,
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  font: '500 11px/1 var(--font-sans)',
  color: 'var(--admin-text)',
  width: 130,
};

const presetBtn = (active: boolean): React.CSSProperties => ({
  font: '500 10px/1 var(--font-sans)',
  padding: '4px 8px',
  borderRadius: 4,
  border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
  background: active ? 'rgba(74,158,255,.08)' : 'transparent',
  color: active ? 'var(--accent-blue)' : 'var(--admin-muted)',
  cursor: 'pointer',
});

const CsBookingsDateRangeFilter: React.FC<Props> = ({ range, onChange, variant = 'inline' }) => {
  const todayStart = ymdLocal(new Date());
  const isTodayPlus = range.start === todayStart && !range.end;
  const hasCustom = !!(range.start || range.end) && !isTodayPlus;

  const applyTodayPlus = () => onChange({ start: todayStart, end: null });
  const applyDays = (days: number) => {
    const t = new Date();
    onChange({
      start: ymdLocal(t),
      end: ymdLocal(addDays(t, days)),
    });
  };

  if (variant === 'pill') {
    return null;
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        flexWrap: 'wrap',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          font: '600 9px/1 var(--font-mono)',
          color: 'var(--admin-dim)',
          letterSpacing: '.1em',
          marginRight: 2,
        }}
      >
        ARRIVAL
      </span>
      <button type="button" style={presetBtn(isTodayPlus)} onClick={applyTodayPlus}>
        Today+
      </button>
      <button type="button" style={presetBtn(false)} onClick={() => applyDays(30)}>
        30d
      </button>
      <button type="button" style={presetBtn(false)} onClick={() => applyDays(90)}>
        90d
      </button>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <span style={{ font: '500 10px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>From</span>
        <input
          type="date"
          value={range.start ?? ''}
          onChange={(e) => onChange({ ...range, start: e.target.value || null })}
          style={inputStyle}
          aria-label="Arrival from"
        />
      </label>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        <span style={{ font: '500 10px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>To</span>
        <input
          type="date"
          value={range.end ?? ''}
          onChange={(e) => onChange({ ...range, end: e.target.value || null })}
          style={inputStyle}
          aria-label="Arrival to"
        />
      </label>
      {(range.start || range.end) ? (
        <button
          type="button"
          style={presetBtn(false)}
          onClick={() => onChange({ start: null, end: null })}
        >
          Clear
        </button>
      ) : null}
      {hasCustom && range.start ? (
        <span style={{ font: '500 10px/1 var(--font-sans)', color: 'var(--admin-dim)' }}>
          {formatUSDateShort(range.start)}
          {range.end ? ` – ${formatUSDateShort(range.end)}` : ' +'}
        </span>
      ) : null}
    </div>
  );
};

export default CsBookingsDateRangeFilter;
