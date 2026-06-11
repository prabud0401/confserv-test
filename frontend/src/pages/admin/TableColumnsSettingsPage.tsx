import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MAIN_TABLE_TABS, mainTableTabFromParam } from '@/features/settings/mainTablesConfig';
import SectionsSettingsPanel from '@/features/settings/EventsListSettingsPanel';
import TableViewColumnEditor from '@/features/tableViews/TableViewColumnEditor';
import SettingsSidebar from '@/features/settings/SettingsSidebar';
import { useStaffContext } from '@/hooks/useStaffContext';

function ComingSoonPanel({ label }: { label: string }) {
  return (
    <div style={{ padding: '32px 20px', textAlign: 'center' }}>
      <p style={{ font: '500 11px/1.4 var(--font-sans)', color: 'var(--admin-muted)', margin: 0 }}>
        {label} column settings are coming soon.
      </p>
    </div>
  );
}

const tabBtnStyle = (active: boolean): React.CSSProperties => ({
  font: '500 11px/1 var(--font-sans)',
  padding: '6px 12px',
  borderRadius: 6,
  border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
  background: active ? 'rgba(74,158,255,.10)' : 'var(--admin-bg)',
  color: active ? 'var(--accent-blue)' : 'var(--admin-text)',
  cursor: 'pointer',
});

const cardWrapStyle: React.CSSProperties = {
  background: 'var(--admin-surface)',
  border: '1px solid var(--admin-border)',
  borderRadius: 10,
  overflow: 'hidden',
};

const TableColumnsSettingsPage: React.FC = () => {
  const { settingsNav } = useStaffContext();
  const [params, setParams] = useSearchParams();
  const activeTab = mainTableTabFromParam(params.get('table'));

  useEffect(() => {
    if (!params.get('table')) {
      setParams({ table: 'bookings' }, { replace: true });
    }
  }, [params, setParams]);

  const setTableTab = (id: string) => {
    setParams({ table: id }, { replace: true });
  };

  const editorContent = activeTab.comingSoon ? (
    <ComingSoonPanel label={activeTab.label} />
  ) : activeTab.sections ? (
    <SectionsSettingsPanel sections={activeTab.sections} />
  ) : activeTab.viewKey ? (
    <TableViewColumnEditor viewKey={activeTab.viewKey} />
  ) : null;

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <SettingsSidebar items={settingsNav} />

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
            {MAIN_TABLE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTableTab(t.id)}
                style={tabBtnStyle(activeTab.id === t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab.sections ? (
            editorContent
          ) : (
            <div style={cardWrapStyle}>{editorContent}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TableColumnsSettingsPage;
