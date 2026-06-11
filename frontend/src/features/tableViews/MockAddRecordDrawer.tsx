import React, { useMemo, useState } from 'react';
import RightDrawer from '@/components/shell/RightDrawer';
import type { Column } from '@/components/internal/ui';

const SKIP_KEYS = new Set(['_expand', '_row_num', '_action']);

function isFormColumn(col: Column<unknown>): boolean {
  const key = String(col.key);
  if (SKIP_KEYS.has(key)) return false;
  if (!col.label?.trim()) return false;
  return true;
}

function inputTypeForKey(key: string): 'text' | 'number' | 'date' | 'time' | 'textarea' {
  if (key.endsWith('_date') || key === 'arrival_date' || key === 'departure_date' || key === 'start_date' || key === 'end_date')
    return 'date';
  if (key.includes('time') || key.endsWith('_at'))
    return key.endsWith('_at') ? 'text' : 'time';
  if (
    key.includes('quantity') ||
    key.includes('attendance') ||
    key.includes('price') ||
    key.includes('rental') ||
    key.includes('charge') ||
    key.includes('discount') ||
    key.includes('gratuity') ||
    key === 'id' ||
    key.includes('count') ||
    key.includes('order')
  )
    return 'number';
  if (key.includes('description') || key.includes('comments'))
    return 'textarea';
  return 'text';
}

const labelStyle: React.CSSProperties = {
  font: '600 9px/1 var(--font-mono)',
  letterSpacing: '.08em',
  textTransform: 'uppercase',
  color: 'var(--admin-muted)',
  marginBottom: 4,
};

const inputStyle: React.CSSProperties = {
  font: '400 12px/1.4 var(--font-sans)',
  padding: '6px 10px',
  borderRadius: 6,
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  width: '100%',
  outline: 'none',
};

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  columns: Column<unknown>[];
  mockEntityLabel?: string;
};

/** Mock right-panel form — one field per table column (no API save). */
const MockAddRecordDrawer: React.FC<Props> = ({
  open,
  onClose,
  title,
  subtitle = 'Preview only — changes are not saved',
  columns,
  mockEntityLabel = 'record',
}) => {
  const formColumns = useMemo(() => columns.filter(isFormColumn), [columns]);

  const [values, setValues] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (!open) return;
    const init: Record<string, string> = {};
    for (const col of formColumns) {
      init[String(col.key)] = '';
    }
    setValues(init);
  }, [open, formColumns]);

  const setField = (key: string, v: string) => {
    setValues((prev) => ({ ...prev, [key]: v }));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.alert(`Mock: new ${mockEntityLabel} captured (not persisted).`);
    onClose();
  };

  return (
    <RightDrawer open={open} onClose={onClose} title={title} subtitle={subtitle} width={480}>
      <form
        onSubmit={onSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minHeight: 0,
        }}
      >
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {formColumns.map((col) => {
            const key = String(col.key);
            const inputType = inputTypeForKey(key);
            return (
              <div key={key}>
                <label style={labelStyle} htmlFor={`mock-add-${key}`}>
                  {col.label}
                </label>
                {inputType === 'textarea' ? (
                  <textarea
                    id={`mock-add-${key}`}
                    rows={3}
                    value={values[key] ?? ''}
                    onChange={(e) => setField(key, e.target.value)}
                    style={{ ...inputStyle, resize: 'vertical', minHeight: 64 }}
                  />
                ) : (
                  <input
                    id={`mock-add-${key}`}
                    type={inputType === 'time' ? 'text' : inputType}
                    placeholder={inputType === 'time' ? 'e.g. 8:00 PM' : undefined}
                    value={values[key] ?? ''}
                    onChange={(e) => setField(key, e.target.value)}
                    style={inputStyle}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            padding: '12px 16px',
            borderTop: '1px solid var(--admin-border)',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              font: '500 11px/1 var(--font-sans)',
              padding: '8px 14px',
              borderRadius: 6,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-bg)',
              color: 'var(--admin-text)',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              font: '500 11px/1 var(--font-sans)',
              padding: '8px 14px',
              borderRadius: 6,
              border: 'none',
              background: 'var(--accent-blue)',
              color: '#fff',
              cursor: 'pointer',
            }}
          >
            Add (mock)
          </button>
        </div>
      </form>
    </RightDrawer>
  );
};

export default MockAddRecordDrawer;
