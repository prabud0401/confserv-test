import React from 'react';
import { Check, Lock, Calendar, Clock, Users, FileText, Mail } from 'lucide-react';
import { UtensilsCrossed as Utensils, Wine, Speaker, Armchair } from 'lucide-react';
import { usePortal } from './PortalContext';
import { formatUSDate } from '@/lib/dateFormat';

const PostSign: React.FC = () => {
  const { events, booking, coordinatorName, property } = usePortal();
  const ev = events[0];
  const signedToday = formatUSDate(new Date().toISOString());
  const coordInitials = coordinatorName.split(/\s+/).map((w) => w[0]).join('').toUpperCase().slice(0, 2) || '??';
  const coordEmail = property?.property_contact || booking.booking_contact_email || '';

  return (
    <div style={{ height: 'calc(100vh - 57px)', background: 'var(--admin-bg)', display: 'flex', justifyContent: 'center', overflow: 'auto' }}>
      <div style={{ width: 700, maxWidth: '100%', padding: '0 20px' }}>
        {/* Success banner */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: 24 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
            <Check size={22} color="#059669" />
          </div>
          <h1 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, color: 'var(--admin-text)' }}>BEO Signed Successfully</h1>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--admin-dim)', lineHeight: 1.6, maxWidth: 420 }}>
            Signed by <strong>{booking.booking_contact_name || 'Guest'}</strong> on {signedToday}.
            A copy has been sent to your email. Hotel operations will receive this BEO for final preparation.
          </p>
        </div>

        {/* Locked banner */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 8, background: '#eef4ff', marginBottom: 20, fontSize: 12, color: '#1e40af' }}>
          <Lock size={14} />
          <span>This BEO is now locked. Contact your coordinator to request any changes.</span>
        </div>

        {/* BEO card */}
        <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '28px 28px 24px', boxShadow: 'var(--shadow-sm)', marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 600, color: 'var(--admin-text)' }}>{ev?.event_name || 'Event'}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px 24px', marginBottom: 22, paddingBottom: 18, borderBottom: '1px solid var(--admin-border)' }}>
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

          {/* Section chips */}
          {[
            { icon: <Utensils size={13} />, label: 'Catering', detail: 'As specified' },
            { icon: <Wine size={13} />, label: 'Beverage', detail: 'As specified' },
            { icon: <Speaker size={13} />, label: 'AV', detail: 'As specified' },
          ].map((section) => (
            <div key={section.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', borderBottom: '1px solid var(--admin-border)' }}>
              <span style={{ color: '#4a9eff', display: 'flex' }}>{section.icon}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: '.06em', color: '#4a9eff', width: 80, flexShrink: 0 }}>{section.label}</span>
              <span style={{ fontSize: 13, color: 'var(--admin-dim)' }}>{section.detail}</span>
            </div>
          ))}

          {/* Signature */}
          <div style={{ padding: '18px 0 0', borderTop: '1px solid var(--admin-border)', marginTop: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 10 }}>Electronic Signature</div>
            <div style={{ padding: '14px 18px', borderRadius: 8, background: '#f9fafb', border: '1px solid var(--admin-border)' }}>
              <div style={{ fontSize: 18, fontStyle: 'italic', fontWeight: 500, color: 'var(--admin-text)', marginBottom: 6 }}>
                {booking.booking_contact_name || 'Guest'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--admin-muted)', lineHeight: 1.8 }}>
                Date: {signedToday}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
          <button style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px 0', borderRadius: 7, border: '1px solid var(--admin-border)', background: 'var(--admin-surface)', color: 'var(--admin-text)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
            <FileText size={15} /> Download PDF
          </button>
          <button style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '10px 0', borderRadius: 7, border: 'none', background: '#32373F', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
            <Mail size={15} /> Email Coordinator
          </button>
        </div>

        {/* Coordinator card */}
        <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#3730a3', flexShrink: 0 }}>
            {coordInitials}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)' }}>{coordinatorName}</div>
            {coordEmail && (
              <div style={{ fontSize: 12, color: 'var(--admin-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Mail size={11} /> {coordEmail}
              </div>
            )}
          </div>
          <span style={{ fontSize: 11, color: 'var(--admin-muted)' }}>Your Coordinator</span>
        </div>
      </div>
    </div>
  );
};

export default PostSign;
