import React, { useState } from 'react';
import {
  DELPHI_SYNC_ENV_VARS,
  DELPHI_SYNC_RECOMMENDED_ORDER,
  DELPHI_SYNC_SECTIONS,
} from './catalog';
import DelphiSyncPropertyPanel from './panels/DelphiSyncPropertyPanel';
import DelphiSyncCatalogPanel from './panels/DelphiSyncCatalogPanel';
import DelphiSyncBookingsPanel from './panels/DelphiSyncBookingsPanel';
import {
  delphiSettingsCardStyle,
  delphiSettingsHelpStyle,
  delphiTabButtonStyle,
  staffPanelBarStyle,
} from './settingsStyles';

const monoTag: React.CSSProperties = {
  font: '400 10px/1 var(--font-mono)',
  color: 'var(--admin-muted)',
  background: 'var(--admin-bg)',
  padding: '2px 6px',
  borderRadius: 4,
  border: '1px solid var(--admin-border)',
};

const DelphiSyncPanel: React.FC = () => {
  const [activeSection, setActiveSection] = useState<string>('bookings');

  const tabs = [
    ...DELPHI_SYNC_SECTIONS.map((s) => ({ id: s.id, label: s.label })),
    { id: 'reference', label: 'Reference' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ ...staffPanelBarStyle(), gap: 4 }}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveSection(t.id)}
            style={delphiTabButtonStyle(activeSection === t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        {activeSection === 'property' ? <DelphiSyncPropertyPanel /> : null}
        {activeSection === 'catalog' ? <DelphiSyncCatalogPanel /> : null}
        {activeSection === 'bookings' ? <DelphiSyncBookingsPanel /> : null}

        {activeSection === 'reference' ? (
          <>
            <p style={delphiSettingsHelpStyle}>
              Run pulls in this order: property workbook, then catalog per hotel, then bookings with the
              parameters saved on the Bookings tab.
            </p>
            <div style={delphiSettingsCardStyle}>
              <div style={{ font: '600 13px/1 var(--font-sans)', color: 'var(--admin-text)', marginBottom: 10 }}>
                Recommended pull order
              </div>
              <ol style={{ margin: 0, paddingLeft: 18, font: '400 12px/1.5 var(--font-sans)', color: 'var(--admin-text)' }}>
                {DELPHI_SYNC_RECOMMENDED_ORDER.map((line) => (
                  <li key={line} style={{ marginBottom: 6 }}>
                    <code style={monoTag}>{line}</code>
                  </li>
                ))}
              </ol>
            </div>
            <div style={delphiSettingsCardStyle}>
              <div style={{ font: '600 13px/1 var(--font-sans)', color: 'var(--admin-text)', marginBottom: 10 }}>
                Environment variables
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {DELPHI_SYNC_ENV_VARS.map((v) => (
                  <div key={v.name} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'baseline' }}>
                    <code style={monoTag}>{v.name}</code>
                    <span style={{ font: '400 12px/1.4 var(--font-sans)', color: 'var(--admin-muted)' }}>{v.affects}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default DelphiSyncPanel;
