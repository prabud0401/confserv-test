import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ConfServLockup } from '@/components/ui/Brand';
import { Icon } from '@/components/ui/Icon';
import { useRefreshPortalProfile } from '@/hooks/useRefreshPortalProfile';
import {
  getWorkspaceAccess,
  resolvePostLoginPath,
  shouldShowWorkspaceHub,
  type WorkspaceId,
} from '@/lib/portalWorkspace';
import type { RootState } from '@/store';

type HubCard = {
  workspace: WorkspaceId;
  to: string;
  icon: typeof Icon.Users;
  title: string;
  description: string;
  color: string;
  soon: boolean;
};

function buildHubCards(urlPrefix: string): HubCard[] {
  return [
    {
      workspace: 'client',
      to: '/client',
      icon: Icon.Users,
      title: 'Client Portal',
      description: 'Customer-facing BEO review, document upload, e-sign, and submission workflow.',
      color: '#9a6b2d',
      soon: true,
    },
    {
      workspace: 'cs',
      to: `/${urlPrefix}/bookings`,
      icon: Icon.Building,
      title: 'Conference Services',
      description: 'Inbox, BEO workspace, initiate portal links, and manage event operations.',
      color: '#2563eb',
      soon: false,
    },
    {
      workspace: 'manage',
      to: `/${urlPrefix}/bookings`,
      icon: Icon.Database,
      title: 'Management',
      description: 'Delphi mirror, bookings, properties, field mappings, and database tables.',
      color: '#059669',
      soon: false,
    },
  ];
}

export default function ConfServHubPage() {
  const navigate = useNavigate();
  const profile = useSelector((s: RootState) => s.user.profile);
  const refreshProfile = useRefreshPortalProfile();

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const access = useMemo(() => getWorkspaceAccess(profile?.permission_keys ?? []), [profile]);
  const urlPrefix = profile?.url_prefix || 'cs';

  const visibleCards = useMemo(
    () => buildHubCards(urlPrefix).filter((c) => access[c.workspace]),
    [access, urlPrefix],
  );

  useEffect(() => {
    if (!profile?.permission_keys?.length) return;
    if (!shouldShowWorkspaceHub(profile)) {
      navigate(resolvePostLoginPath(profile), { replace: true });
    }
  }, [profile, navigate]);

  if (profile?.permission_keys?.length && !shouldShowWorkspaceHub(profile)) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--admin-bg)',
          color: 'var(--admin-muted)',
          font: '400 13px/1 var(--font-sans)',
        }}
      >
        Redirecting…
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--admin-bg)',
        fontFamily: 'var(--font-sans)',
        padding: 32,
      }}
    >
      <div style={{ marginBottom: 40, textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <ConfServLockup size="lg" />
        </div>
        <p
          style={{
            font: '400 14px/1.5 var(--font-sans)',
            color: 'var(--admin-muted)',
            maxWidth: 420,
            margin: '0 auto',
          }}
        >
          Select a workspace to get started.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 900 }}>
        {visibleCards.map((card) => {
          const Ic = card.icon;
          const content = (
            <div
              style={{
                width: 260,
                padding: '28px 24px',
                background: 'var(--admin-surface)',
                border: '1px solid var(--admin-border)',
                borderRadius: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
                cursor: card.soon ? 'default' : 'pointer',
                opacity: card.soon ? 0.5 : 1,
                transition: 'box-shadow .15s ease, border-color .15s ease, transform .15s ease',
                position: 'relative',
              }}
              onMouseEnter={(e) => {
                if (card.soon) return;
                e.currentTarget.style.borderColor = card.color;
                e.currentTarget.style.boxShadow = `0 4px 20px ${card.color}18`;
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--admin-border)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {card.soon && (
                <span
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    font: '700 9px/1 var(--font-mono)',
                    letterSpacing: '.1em',
                    textTransform: 'uppercase',
                    color: 'var(--admin-muted)',
                    padding: '4px 8px',
                    borderRadius: 9999,
                    background: 'var(--admin-bg)',
                    border: '1px solid var(--admin-border)',
                  }}
                >
                  Soon
                </span>
              )}
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: `${card.color}10`,
                  border: `1px solid ${card.color}25`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ic s={22} c={card.color} />
              </div>
              <div>
                <div
                  style={{
                    font: '600 16px/1.2 var(--font-sans)',
                    color: 'var(--admin-text)',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {card.title}
                </div>
                <p
                  style={{
                    font: '400 12px/1.5 var(--font-sans)',
                    color: 'var(--admin-muted)',
                    margin: '6px 0 0',
                  }}
                >
                  {card.description}
                </p>
              </div>
              {!card.soon && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    font: '600 12px/1 var(--font-sans)',
                    color: card.color,
                    marginTop: 4,
                  }}
                >
                  Open <Icon.ChevronRight s={14} c={card.color} />
                </div>
              )}
            </div>
          );

          if (card.soon) return <div key={card.workspace}>{content}</div>;
          return (
            <Link key={card.workspace} to={card.to} style={{ textDecoration: 'none', color: 'inherit' }}>
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
