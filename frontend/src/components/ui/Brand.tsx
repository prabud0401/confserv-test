/** @deprecated Use ConfServLockup */
export const ConServLockup = ConfServLockup;

export function ConfServLockup({ size = 'md' }: { size?: 'lg' | 'md' | 'sm' }) {
  const fs = { lg: 20, md: 16, sm: 14 }[size];
  const sub = { lg: 10, md: 9, sm: 8 }[size];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <span
        style={{
          font: `600 ${fs}px/1 var(--font-sans)`,
          color: 'var(--admin-text)',
          letterSpacing: '-0.01em',
        }}
      >
        ConfServ
      </span>
      <span
        style={{
          font: `500 ${sub}px/1 var(--font-mono)`,
          color: 'var(--admin-muted)',
          textTransform: 'uppercase',
          letterSpacing: '.18em',
        }}
      >
        Conference Services
      </span>
    </div>
  );
}
