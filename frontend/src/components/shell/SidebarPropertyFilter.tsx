import React from 'react';
import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';
import { SB } from './AppSidebar';

/** Sidebar property filter — multi-select; empty selection = all in scope. */
export default function SidebarPropertyFilter() {
  const {
    properties,
    selectedPropertyNames,
    toggleProperty,
    clearPropertySelection,
    showAllOption,
    compact,
  } = useAdminPropertyFilter();

  if (properties.length === 0) return null;

  const isSelected = (name: string) => selectedPropertyNames.includes(name);
  const allActive = selectedPropertyNames.length === 0;

  if (properties.length === 1 && !showAllOption) {
    return (
      <div style={{ padding: '8px 12px', borderTop: `1px solid ${SB.border}` }}>
        <div style={{ font: '600 8px/1 var(--font-mono)', letterSpacing: '.12em', color: SB.section, marginBottom: 6 }}>
          PROPERTY
        </div>
        <div
          style={{
            font: '500 11px/1.2 var(--font-sans)',
            color: SB.white,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          title={properties[0].name}
        >
          {properties[0].name}
        </div>
      </div>
    );
  }

  if (compact && properties.length <= 2) {
    return (
      <div style={{ padding: '8px 12px', borderTop: `1px solid ${SB.border}` }}>
        <div style={{ font: '600 8px/1 var(--font-mono)', letterSpacing: '.12em', color: SB.section, marginBottom: 8 }}>
          PROPERTY
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {showAllOption && (
            <button type="button" onClick={() => clearPropertySelection()} style={pillStyle(allActive)}>
              All
            </button>
          )}
          {properties.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => toggleProperty(p.name)}
              title={p.name}
              style={pillStyle(isSelected(p.name))}
            >
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {shortName(p.name)}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '12px 20px', borderTop: `1px solid ${SB.border}`, maxHeight: 200, overflowY: 'auto' }}>
      <div style={{ font: '600 9px/1 var(--font-mono)', letterSpacing: '.14em', color: SB.section, marginBottom: 8 }}>
        PROPERTIES
      </div>
      {showAllOption && (
        <div
          onClick={() => clearPropertySelection()}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer' }}
        >
          <span style={dotStyle(allActive)} />
          <span style={{ font: '500 12px/1 var(--font-sans)', color: allActive ? SB.white : SB.text, flex: 1 }}>
            All properties
          </span>
        </div>
      )}
      {properties.map((p) => {
        const on = isSelected(p.name);
        return (
          <div
            key={p.name}
            onClick={() => toggleProperty(p.name)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', cursor: 'pointer' }}
          >
            <span style={dotStyle(on)} />
            <span
              style={{
                font: '500 12px/1 var(--font-sans)',
                color: on ? SB.white : SB.text,
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {p.name}
            </span>
            {p.count != null && (
              <span style={{ font: '400 10px/1 var(--font-mono)', color: SB.section }}>{p.count}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function shortName(name: string): string {
  if (name.length <= 22) return name;
  return `${name.slice(0, 20)}…`;
}

function pillStyle(active: boolean): React.CSSProperties {
  return {
    width: '100%',
    textAlign: 'left',
    padding: '6px 10px',
    borderRadius: 6,
    border: `1px solid ${active ? SB.accent : SB.border}`,
    background: active ? SB.accentSoft : SB.hover,
    color: active ? SB.white : SB.text,
    font: '500 11px/1 var(--font-sans)',
    cursor: 'pointer',
  };
}

function dotStyle(on: boolean): React.CSSProperties {
  return {
    width: 7,
    height: 7,
    borderRadius: 999,
    flexShrink: 0,
    background: on ? SB.accent : 'transparent',
    border: `1.5px solid ${on ? SB.accent : SB.section}`,
  };
}

/** Auto-select sole property when user only has one. */
export function useAutoSelectSingleProperty() {
  const { properties, selectedPropertyNames, setActiveProperty, showAllOption } = useAdminPropertyFilter();
  React.useEffect(() => {
    if (!showAllOption && properties.length === 1 && selectedPropertyNames.length === 0) {
      setActiveProperty(properties[0].name);
    }
  }, [properties, selectedPropertyNames.length, setActiveProperty, showAllOption]);
}
