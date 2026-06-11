import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDdlTableIndexQuery } from '@/services/ddlTablesApi';
import DdlTableManager from '@/features/internal/ddl/DdlTableManager';
import { Icon } from '@/components/ui/Icon';

const SLUG_OK = /^[a-z][a-z0-9_]*$/;

const InternalDbTablesPage: React.FC = () => {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const { data: tables = [], isLoading } = useDdlTableIndexQuery();

  const active = slug && SLUG_OK.test(slug) ? slug : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Toolbar with table selector */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 12px',
          borderBottom: '1px solid var(--admin-border)',
          background: 'var(--admin-surface)',
          flexShrink: 0,
          minHeight: 36,
        }}
      >
        <select
          value={active ?? ''}
          onChange={(e) => {
            const v = e.target.value;
            if (v) navigate(`/manage/tables/${v}`);
          }}
          style={{
            border: '1px solid var(--admin-border)',
            background: 'var(--admin-bg)',
            color: 'var(--admin-text)',
            borderRadius: 4,
            padding: '3px 8px',
            fontSize: 11,
            minWidth: 200,
          }}
        >
          <option value="" disabled>
            {isLoading ? 'Loading…' : 'Select a table'}
          </option>
          {tables.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.slug} — {[t.db_schema, t.table].join('.')}
            </option>
          ))}
        </select>
      </div>

      {active ? (
        <div style={{ flex: 1, minHeight: 0 }}>
          <DdlTableManager slug={active} />
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div className="text-center" style={{ color: 'var(--admin-muted)' }}>
            <Icon.Database s={32} c="var(--admin-border)" />
            <div className="text-sm mt-3">Select a table from the dropdown above.</div>
            <div className="text-[11px] mt-1" style={{ color: 'var(--admin-dim)' }}>
              {isLoading ? 'Loading table list…' : `${tables.length} table${tables.length !== 1 ? 's' : ''} available`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternalDbTablesPage;
