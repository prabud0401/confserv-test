import { Table, Users, Calendar, FileText, Inbox, LayoutDashboard, type LucideIcon } from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Table,
  Users,
  Calendar,
  FileText,
  Inbox,
  LayoutDashboard,
};

type Props = {
  title: string;
  description?: string;
  icon?: string;
};

export default function ComingSoonPage({ title, description, icon }: Props) {
  const Icon = icon ? ICON_MAP[icon] : undefined;

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          maxWidth: 420,
          margin: '0 auto',
          padding: '32px 28px',
          textAlign: 'center',
          background: 'var(--admin-surface)',
          border: '1px solid var(--admin-border)',
          borderRadius: 10,
        }}
      >
        {Icon ? (
          <div
            style={{
              width: 44,
              height: 44,
              margin: '0 auto 16px',
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--admin-bg)',
              border: '1px solid var(--admin-border)',
            }}
          >
            <Icon size={20} color="var(--admin-muted)" />
          </div>
        ) : null}
        <p
          style={{
            margin: 0,
            font: '600 18px/1.2 var(--font-sans)',
            color: 'var(--admin-text)',
          }}
        >
          {title}
        </p>
        <p
          style={{
            margin: '10px 0 0',
            font: '500 11px/1 var(--font-mono)',
            letterSpacing: '.12em',
            textTransform: 'uppercase',
            color: 'var(--accent-blue)',
          }}
        >
          Coming soon
        </p>
        {description ? (
          <p
            style={{
              margin: '14px 0 0',
              font: '400 13px/1.5 var(--font-sans)',
              color: 'var(--admin-muted)',
            }}
          >
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
