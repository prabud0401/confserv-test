import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowRight, FileText, Calendar, Clock, Users } from 'lucide-react';
import { Armchair } from 'lucide-react';
import { usePortal } from './PortalContext';
import { formatUSDate } from '@/lib/dateFormat';

const BeoSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ marginBottom: 18 }}>
    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: '.06em', color: '#4a9eff', marginBottom: 6 }}>{title}</div>
    <div style={{ fontSize: 13, color: 'var(--admin-dim)', lineHeight: 1.7 }}>{children}</div>
  </div>
);

const ESign: React.FC = () => {
  const navigate = useNavigate();
  const { events, booking, hotelName, hotelCity } = usePortal();
  const [agreed, setAgreed] = useState(false);
  const ev = events[0];
  const signedToday = formatUSDate(new Date().toISOString());

  return (
    <div style={{ height: 'calc(100vh - 57px)', background: 'var(--admin-bg)', padding: '16px 32px 0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Green status bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #bbf7d0', maxWidth: 1060, margin: '0 auto 12px', flexShrink: 0, width: '100%', boxSizing: 'border-box' }}>
        <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Check size={14} color="#059669" />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#065f46' }}>Your BEO has been reviewed and approved</span>
      </div>

      <div style={{ maxWidth: 1060, margin: '0 auto 12px', flexShrink: 0, width: '100%' }}>
        <h1 style={{ margin: '0 0 2px', fontSize: 20, fontWeight: 700, color: 'var(--admin-text)' }}>Final Banquet Event Order</h1>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--admin-dim)' }}>Ready for Signature</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, alignItems: 'start', maxWidth: 1060, margin: '0 auto', flex: 1, overflow: 'auto', minHeight: 0, paddingBottom: 16, width: '100%' }}>
        {/* BEO Document */}
        <div>
          <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '32px 28px', boxShadow: 'var(--shadow-sm)', marginBottom: 20 }}>
            <div style={{ marginBottom: 20, textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.1em', color: 'var(--admin-text)', marginBottom: 2 }}>{hotelName}</div>
              <div style={{ fontSize: 10, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
                {hotelCity ? `${hotelCity} \u00b7 ` : ''}Banquet Event Order
              </div>
              <div style={{ width: 48, height: 1.5, background: 'linear-gradient(90deg, #4a9eff 0%, #7bb8ff 50%, #4a9eff 100%)', borderRadius: 1, margin: '10px auto 0' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px 24px', marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid var(--admin-border)' }}>
              {[
                { icon: Calendar, label: 'Date', value: ev?.start_date ? formatUSDate(ev.start_date) : 'TBD' },
                { icon: Clock, label: 'Time', value: ev?.start_time_12_hour && ev?.end_time_12_hour ? `${ev.start_time_12_hour} - ${ev.end_time_12_hour}` : 'TBD' },
                { icon: Armchair, label: 'Room', value: ev?.function_room_name || 'TBD' },
                { icon: Users, label: 'Guarantee', value: ev?.guaranteed_attendance != null ? `${ev.guaranteed_attendance} guests` : 'TBD' },
                { icon: FileText, label: 'BEO #', value: ev?.beo_number_text || 'Draft' },
              ].map((item) => (
                <div key={item.label}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 3 }}>
                    <item.icon size={12} />
                    {item.label}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--admin-text)' }}>{item.value}</div>
                </div>
              ))}
            </div>

            <BeoSection title="Room Setup">
              {ev?.function_room_setup_name || 'Theater style'} seating for {ev?.guaranteed_attendance ?? '250'} guests.
            </BeoSection>
            <BeoSection title="Catering">
              Catering service as specified in event details. Includes dietary accommodations as noted.
            </BeoSection>
            <BeoSection title="Beverage">
              Beverage service as specified. Continuous throughout event.
            </BeoSection>
            <BeoSection title="Audio / Visual">
              AV equipment as specified in event details.
            </BeoSection>
          </div>

          {/* Changes summary */}
          <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '24px 24px 20px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--admin-text)', marginBottom: 14 }}>Changes from Review</div>
            {[
              { field: 'AV Display', from: 'LED Screen (70")', to: 'Projector with rear screen', reason: 'Equipment availability' },
              { field: 'Catering timing', from: '8:00 AM', to: '8:30 AM', reason: 'Kitchen scheduling' },
            ].map((change, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: i < 1 ? '1px solid var(--admin-border)' : 'none', fontSize: 12 }}>
                <div style={{ width: 110, fontWeight: 600, color: 'var(--admin-dim)', flexShrink: 0 }}>{change.field}</div>
                <span style={{ color: 'var(--admin-muted)', textDecoration: 'line-through' }}>{change.from}</span>
                <ArrowRight size={13} color="#4a9eff" />
                <span style={{ fontWeight: 600, color: '#4a9eff' }}>{change.to}</span>
                <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--admin-muted)', fontStyle: 'italic' }}>{change.reason}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Signature panel */}
        <div style={{ position: 'sticky', top: 80, background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '28px 24px', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 600, color: 'var(--admin-text)' }}>Electronic Signature</h3>
          <p style={{ margin: '0 0 18px', fontSize: 12, color: 'var(--admin-dim)', lineHeight: 1.5 }}>
            By signing below, you confirm that the event details are accurate and you authorize {hotelName} to proceed with arrangements.
          </p>

          {/* Signature pad */}
          <div style={{ height: 120, borderRadius: 8, border: '1px solid var(--admin-border)', background: '#fafafa', marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <svg width="200" height="50" viewBox="0 0 200 50" fill="none" style={{ opacity: 0.7 }}>
              <path d="M10 35 C 20 10, 40 10, 50 30 S 70 45, 85 25 C 95 10, 105 15, 110 30 L 120 20 C 130 10, 140 15, 150 25 S 170 35, 190 20" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
            <div style={{ position: 'absolute', bottom: 6, right: 8, fontSize: 10, color: 'var(--admin-muted)' }}>Sign above</div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginBottom: 18, fontSize: 12 }}>
            <button style={{ background: 'none', border: 'none', color: '#4a9eff', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 500 }}>Clear</button>
            <button style={{ background: 'none', border: 'none', color: '#4a9eff', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 12, fontWeight: 500 }}>Type instead</button>
          </div>

          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)', marginBottom: 4 }}>Printed Name</div>
            <input type="text" defaultValue={booking.booking_contact_name || ''} style={{ width: '100%', padding: '8px 12px', borderRadius: 7, border: '1px solid var(--admin-border)', background: 'var(--admin-surface)', fontSize: 13, fontFamily: 'var(--font-sans)', color: 'var(--admin-text)', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)', marginBottom: 4 }}>Title</div>
            <input type="text" placeholder="Director of Events" style={{ width: '100%', padding: '8px 12px', borderRadius: 7, border: '1px solid var(--admin-border)', background: 'var(--admin-surface)', fontSize: 13, fontFamily: 'var(--font-sans)', color: 'var(--admin-text)', boxSizing: 'border-box' }} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)', marginBottom: 4 }}>Date</div>
            <input type="text" value={signedToday} readOnly style={{ width: '100%', padding: '8px 12px', borderRadius: 7, border: '1px solid var(--admin-border)', background: '#f9fafb', fontSize: 13, fontFamily: 'var(--font-sans)', color: 'var(--admin-muted)', boxSizing: 'border-box' }} />
          </div>

          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 18, cursor: 'pointer' }}>
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: 2, accentColor: '#4a9eff', width: 16, height: 16, flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'var(--admin-dim)', lineHeight: 1.5 }}>
              I confirm the event details above are accurate and authorize {hotelName} to proceed with arrangements as described in this BEO.
            </span>
          </label>

          <button
            disabled={!agreed}
            onClick={() => agreed && navigate('../signed')}
            style={{ width: '100%', padding: '11px 0', borderRadius: 7, border: 'none', background: agreed ? '#32373F' : '#d1d5db', color: agreed ? '#fff' : '#9ca3af', fontSize: 14, fontWeight: 600, cursor: agreed ? 'pointer' : 'not-allowed', fontFamily: 'var(--font-sans)', marginBottom: 12, transition: 'background .2s' }}
          >
            Sign & Confirm
          </button>
          <div style={{ textAlign: 'center' }}>
            <button style={{ background: 'none', border: 'none', fontSize: 12, color: '#4a9eff', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', textDecoration: 'underline' }}>Download PDF</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ESign;
