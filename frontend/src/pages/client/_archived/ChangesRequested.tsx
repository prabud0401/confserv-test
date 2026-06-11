import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Check, Send } from 'lucide-react';
import { usePortal } from './PortalContext';

const ChangesRequested: React.FC = () => {
  const navigate = useNavigate();
  const { events, coordinatorName } = usePortal();
  const eventName = events[0]?.event_name || 'Event';

  return (
    <div style={{ height: 'calc(100vh - 57px)', background: 'var(--admin-bg)', display: 'flex', justifyContent: 'center', overflow: 'auto' }}>
      <div style={{ width: 640, maxWidth: '100%', padding: '0 20px' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>
          Changes Requested
        </div>
        <h1 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 700, color: 'var(--admin-text)' }}>{eventName}</h1>
        <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--admin-dim)' }}>
          Your coordinator has flagged some fields for review. Please update them and re-submit.
        </p>

        {/* Warning banner */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderRadius: 8, background: '#fffbeb', border: '1px solid #fde68a', marginBottom: 24 }}>
          <AlertTriangle size={18} color="#d97706" />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#92400e' }}>Changes requested by your coordinator</div>
            <div style={{ fontSize: 12, color: '#b45309' }}><strong>{coordinatorName}</strong> &middot; 2 items need your attention</div>
          </div>
        </div>

        {/* Flagged fields */}
        <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', boxShadow: 'var(--shadow-sm)', marginBottom: 16, overflow: 'hidden' }}>
          {/* Field 1 */}
          <div style={{ padding: '20px 24px', borderLeft: '4px solid #f59e0b', borderBottom: '1px solid var(--admin-border)' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', color: '#d97706', marginBottom: 8 }}>AV &middot; Display</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)' }}>Current:</span>
              <span style={{ fontSize: 13, color: 'var(--admin-text)' }}>LED Screen (70")</span>
            </div>
            <div style={{ padding: '10px 14px', borderRadius: 7, background: '#fffbeb', border: '1px solid #fde68a', marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#92400e', marginBottom: 3 }}>Coordinator note</div>
              <p style={{ margin: 0, fontSize: 12, color: '#b45309', fontStyle: 'italic', lineHeight: 1.5 }}>
                We only have projectors for the Grand Ballroom. LED screens are available for breakout rooms. Could you switch to a projector setup or choose a different room?
              </p>
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)', marginBottom: 6 }}>Your updated answer</div>
            <input type="text" defaultValue="Projector with rear screen" style={{ width: '100%', padding: '8px 12px', borderRadius: 7, border: '1px solid var(--admin-border)', background: 'var(--admin-surface)', fontSize: 13, fontFamily: 'var(--font-sans)', color: 'var(--admin-text)', boxSizing: 'border-box' }} />
          </div>

          {/* Field 2 */}
          <div style={{ padding: '20px 24px', borderLeft: '4px solid #f59e0b' }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', color: '#d97706', marginBottom: 8 }}>AV &middot; Connectivity</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)' }}>Current:</span>
              <span style={{ fontSize: 13, color: 'var(--admin-text)' }}>100 Mbps dedicated</span>
            </div>
            <div style={{ padding: '10px 14px', borderRadius: 7, background: '#fffbeb', border: '1px solid #fde68a', marginBottom: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#92400e', marginBottom: 3 }}>Coordinator note</div>
              <p style={{ margin: 0, fontSize: 12, color: '#b45309', fontStyle: 'italic', lineHeight: 1.5 }}>
                Our max dedicated bandwidth per room is 50 Mbps. Would 25 or 50 Mbps work for your needs?
              </p>
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)', marginBottom: 6 }}>Your updated answer</div>
            <select defaultValue="50" style={{ width: '100%', padding: '8px 12px', borderRadius: 7, border: '1px solid var(--admin-border)', background: 'var(--admin-surface)', fontSize: 13, fontFamily: 'var(--font-sans)', color: 'var(--admin-text)' }}>
              <option value="25">25 Mbps dedicated</option>
              <option value="50">50 Mbps dedicated</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #bbf7d0', marginBottom: 28 }}>
          <Check size={16} color="#16a34a" />
          <span style={{ fontSize: 13, color: '#065f46', fontWeight: 500 }}>15 other fields unchanged and accepted</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={() => navigate('../esign')} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 28px', borderRadius: 7, border: 'none', background: '#32373F', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
            <Send size={14} /> Re-Submit Updated Fields
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangesRequested;
