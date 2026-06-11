import React from 'react';
import type { ConfservPropertyRow } from '@/types/bookingMirror';
import { formatUSDateTime } from '@/lib/dateFormat';

type FieldDef = {
  label: string;
  key: keyof ConfservPropertyRow;
  format?: (v: unknown) => string;
};

const boolLabel = (v: unknown) => (v ? 'Yes' : 'No');

const SECTIONS: { title: string; fields: FieldDef[] }[] = [
  {
    title: 'Identity',
    fields: [
      { label: 'Abbreviation', key: 'abbreviation' },
      { label: 'Code', key: 'property_code' },
      { label: 'Brand', key: 'brand_name' },
      { label: 'Region', key: 'region' },
      { label: 'Timezone', key: 'property_timezone' },
      { label: 'Currency', key: 'default_currency' },
      { label: 'Active', key: 'is_active', format: boolLabel },
    ],
  },
  {
    title: 'Address & Contact',
    fields: [
      { label: 'Address', key: 'address_line_1' },
      { label: 'Address 2', key: 'address_line_2' },
      { label: 'City', key: 'city' },
      { label: 'Postal Code', key: 'postal_code' },
      { label: 'Country', key: 'country' },
      { label: 'Phone', key: 'phone' },
      { label: 'Contact', key: 'property_contact' },
    ],
  },
  {
    title: 'Integration',
    fields: [
      { label: 'Salesforce ID', key: 'salesforce_id' },
      { label: 'Region ID', key: 'region_id' },
      { label: 'Record ID', key: 'id' },
      { label: 'Created', key: 'created_at', format: (v) => (v ? formatUSDateTime(v as string) : '—') },
      { label: 'Updated', key: 'updated_at', format: (v) => (v ? formatUSDateTime(v as string) : '—') },
    ],
  },
];

const row: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  padding: '4px 0',
};

type Props = { property: ConfservPropertyRow };

const PropertyDetailCard: React.FC<Props> = ({ property }) => (
  <div
    style={{
      background: 'var(--admin-surface)',
      border: '1px solid var(--admin-border)',
      borderRadius: 10,
      padding: '12px 16px 10px',
      display: 'flex',
      gap: 0,
      flexWrap: 'wrap',
    }}
  >
    {SECTIONS.map((sec, i) => (
      <div
        key={sec.title}
        style={{
          flex: '1 1 200px',
          minWidth: 180,
          padding: '0 16px',
          borderLeft: i > 0 ? '1px solid var(--admin-border)' : undefined,
        }}
      >
        <div
          style={{
            font: '600 8px/1 var(--font-mono)',
            letterSpacing: '.1em',
            textTransform: 'uppercase',
            color: 'var(--admin-dim)',
            marginBottom: 6,
          }}
        >
          {sec.title}
        </div>
        {sec.fields.map((f) => {
          const raw = property[f.key];
          const display = f.format ? f.format(raw) : (raw != null && raw !== '' ? String(raw) : '—');
          const isEmpty = raw == null || raw === '';
          return (
            <div key={f.key} style={row}>
              <span style={{ font: '400 10px/1.4 var(--font-sans)', color: 'var(--admin-muted)', marginRight: 8 }}>
                {f.label}
              </span>
              <span
                style={{
                  font: '500 10px/1.4 var(--font-sans)',
                  color: isEmpty ? 'var(--admin-dim)' : 'var(--admin-text)',
                  textAlign: 'right',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '60%',
                }}
                title={display}
              >
                {display}
              </span>
            </div>
          );
        })}
      </div>
    ))}
  </div>
);

export default PropertyDetailCard;
