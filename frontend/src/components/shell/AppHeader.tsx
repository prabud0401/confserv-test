import React from 'react';

import { useLocation, useNavigate } from 'react-router-dom';

import { ArrowLeft, RefreshCw } from 'lucide-react';

import { useCsBookingsList } from '@/contexts/CsBookingsListContext';

import { usePropertySettingsToolbar } from '@/contexts/PropertySettingsToolbarContext';

import { useExternalUserPage } from '@/contexts/ExternalUserPageContext';

import { useAdminPropertyFilter } from '@/contexts/AdminPropertyFilterContext';

import { propertyHeaderLabel } from '@/lib/propertyScopeFilter';

import { withPropertyBreadcrumb, type StaffBreadcrumbItem } from '@/lib/staffBreadcrumb';

import { Breadcrumb } from '@/components/internal/ui';

import { HEADER_TOOLBAR_CONTROL_HEIGHT } from '@/components/shell/staffPanelLayout';

import CsBookingsBucketBar from '@/features/bookings/filters/CsBookingsBucketBar';

import CsBookingsToolbarRow2 from '@/features/bookings/filters/CsBookingsToolbarRow2';

import PullButton from '@/features/internal/bookings/PullButton';

import NotificationBellTrigger from './NotificationBellTrigger';

import BookingEventsViewToggle from '@/components/shell/BookingEventsViewToggle';

import {

  readDelphiLastSyncTimestamp,

  useDelphiBookingsPull,

} from '@/features/delphiSync/hooks/useDelphiBookingsPull';

import { DELPHI_BOOKINGS_SETTINGS_EVENT } from '@/features/delphiSync/settingsStorage';



/** Compact sync age: 0.3h, 1h, 2d — null when nothing to show (icon only). */

function useSyncAgeLabel(ts: number | null): string | null {

  const [, setTick] = React.useState(0);

  React.useEffect(() => {

    if (!ts) return;

    const id = setInterval(() => setTick((n) => n + 1), 60_000);

    return () => clearInterval(id);

  }, [ts]);

  if (!ts) return null;

  const sec = Math.floor((Date.now() - ts) / 1000);

  if (sec < 60) return null;

  const hrs = sec / 3600;

  if (hrs < 1) return `${hrs.toFixed(1)}h`;

  if (hrs < 24) return `${Math.floor(hrs)}h`;

  return `${Math.floor(hrs / 24)}d`;

}



export type AppHeaderProps = {

  titleFn: (pathname: string, search?: string) => string;

  breadcrumbFn?: (pathname: string, search?: string) => StaffBreadcrumbItem[] | null;

  basePath: string;

  backPath?: string;

  detailRegex?: RegExp;

  showSync?: boolean;

};



const searchInputStyle: React.CSSProperties = {

  font: '400 12px/1 var(--font-sans)',

  height: HEADER_TOOLBAR_CONTROL_HEIGHT,

  boxSizing: 'border-box',

  padding: '0 12px',

  borderRadius: 6,

  border: '1px solid var(--admin-border)',

  background: 'var(--admin-bg)',

  color: 'var(--admin-text)',

  width: 220,

  minWidth: 220,

  flexShrink: 0,

  outline: 'none',

};



const AppHeader: React.FC<AppHeaderProps> = ({

  titleFn,

  breadcrumbFn,

  basePath,

  backPath,

  detailRegex,

  showSync = true,

}) => {

  const location = useLocation();

  const navigate = useNavigate();

  const rel = location.pathname.startsWith(basePath) ? location.pathname.slice(basePath.length) : location.pathname;

  const isCsEventsDetail = /^\/bookings\/events\/\d+$/.test(rel);

  const isCsEventDetail = /^\/bookings\/events\/\d+\/events\/\d+$/.test(rel);

  const isDetail = detailRegex ? detailRegex.test(location.pathname) : false;

  const showDetailBack = isDetail && !isCsEventsDetail && !isCsEventDetail;

  const title = titleFn(location.pathname, location.search);

  const { properties, selectedPropertyNames, activeProperty } = useAdminPropertyFilter();

  const propertyTitle = propertyHeaderLabel(properties, selectedPropertyNames);

  const { isListPage, search, setSearch, detailHeader, listFilters, bookingEventsViewMode, setBookingEventsViewMode } = useCsBookingsList();

  const propertyToolbar = usePropertySettingsToolbar();

  const { detailLabel: externalUserDetailLabel } = useExternalUserPage();

  const showBookingsToolbar = isListPage && !isDetail;

  const twoRowBookingsHeader = showBookingsToolbar && !!listFilters;



  const pageCrumbs: StaffBreadcrumbItem[] | null = React.useMemo(() => {

    if (isCsEventDetail) {

      return [

        { label: 'Bookings', to: `${basePath}/bookings` },

        { label: detailHeader?.bookingName ?? '…', to: detailHeader?.bookingEventsPath },

        { label: detailHeader?.eventName ?? '…' },

      ];

    }

    if (isCsEventsDetail) {

      return [

        { label: 'Bookings', to: `${basePath}/bookings` },

        { label: detailHeader?.bookingName ?? '…' },

      ];

    }

    const csUserDetail = rel.match(/^\/user-approvals\/(\d+)/);

    if (csUserDetail) {

      return [

        { label: 'CS', to: `${basePath}/user-approvals` },

        { label: externalUserDetailLabel ?? '…' },

      ];

    }

    const clientDetail = rel.match(/^\/clients\/(\d+)/);

    if (clientDetail) {

      return [

        { label: 'Clients', to: `${basePath}/clients` },

        { label: externalUserDetailLabel ?? '…' },

      ];

    }

    return breadcrumbFn?.(location.pathname, location.search) ?? null;

  }, [

    isCsEventDetail,

    isCsEventsDetail,

    breadcrumbFn,

    location.pathname,

    location.search,

    basePath,

    detailHeader,

    externalUserDetailLabel,

  ]);



  const headerCrumbs =

    pageCrumbs && pageCrumbs.length > 0 ? withPropertyBreadcrumb(propertyTitle, pageCrumbs) : null;



  const { pull, isLoading, paramsSummary } = useDelphiBookingsPull();

  const [lastSyncTs, setLastSyncTs] = React.useState<number | null>(() => readDelphiLastSyncTimestamp());

  const [done, setDone] = React.useState(false);

  const syncAge = useSyncAgeLabel(lastSyncTs);



  React.useEffect(() => {

    const refresh = () => setLastSyncTs(readDelphiLastSyncTimestamp());

    window.addEventListener(DELPHI_BOOKINGS_SETTINGS_EVENT, refresh);

    return () => window.removeEventListener(DELPHI_BOOKINGS_SETTINGS_EVENT, refresh);

  }, []);



  const onSync = React.useCallback(async () => {

    const outcome = await pull();

    if (!outcome) return;

    setLastSyncTs(outcome.finishedAt);

    setDone(true);

    setTimeout(() => setDone(false), 3000);

  }, [pull]);



  const titleBlock = showDetailBack ? (

    <button

      onClick={() => navigate(backPath ?? basePath)}

      style={{

        display: 'inline-flex',

        alignItems: 'center',

        gap: 6,

        font: '600 18px/1 var(--font-sans)',

        letterSpacing: '-0.01em',

        color: 'var(--admin-text)',

        background: 'none',

        border: 'none',

        cursor: 'pointer',

        padding: 0,

        margin: 0,

      }}

    >

      <ArrowLeft size={18} color="var(--admin-text)" /> {title}

    </button>

  ) : headerCrumbs && headerCrumbs.length > 0 ? (

    <Breadcrumb items={headerCrumbs} />

  ) : (

    <h1 style={{ font: '600 18px/1 var(--font-sans)', letterSpacing: '-0.01em', margin: 0, color: 'var(--admin-text)' }}>

      {title}

    </h1>

  );



  const toolbarRight = (

    <>

      {showBookingsToolbar && listFilters ? (

        <CsBookingsBucketBar

          bucket={listFilters.bucket}

          onBucketChange={listFilters.onBucketChange}

          onArchivePastCheck={listFilters.onArchivePastCheck}

          archiveCheckBusy={listFilters.archiveCheckBusy}

        />

      ) : null}



      {propertyToolbar.showToolbar ? (

        <>

          <input

            type="search"

            placeholder={propertyToolbar.searchPlaceholder}

            value={propertyToolbar.search}

            onChange={(e) => propertyToolbar.setSearch(e.target.value)}

            aria-label={propertyToolbar.searchPlaceholder}

            style={searchInputStyle}

          />

          {propertyToolbar.statsLabel ? (

            <span style={{ font: '400 11px/1 var(--font-mono)', color: 'var(--admin-dim)', whiteSpace: 'nowrap' }}>

              {propertyToolbar.statsLabel}

            </span>

          ) : null}

        </>

      ) : null}



      {showBookingsToolbar ? (

        <input

          type="search"

          placeholder="Search rows…"

          value={search}

          onChange={(e) => setSearch(e.target.value)}

          aria-label="Search bookings"

          style={searchInputStyle}

        />

      ) : null}



      {(isCsEventsDetail || isCsEventDetail) ? (

        <BookingEventsViewToggle mode={bookingEventsViewMode} onChange={setBookingEventsViewMode} />

      ) : null}



      {(isCsEventsDetail || isCsEventDetail) && <PullButton context="booking" />}



      {showSync && showBookingsToolbar && (

        <button

          onClick={() => void onSync()}

          disabled={isLoading}

          title={

            done

              ? 'Synced'

              : isLoading

                ? 'Syncing from Delphi…'

                : syncAge

                  ? `Last sync ${syncAge} ago — ${paramsSummary}`

                  : `Sync from Delphi — ${paramsSummary}`

          }

          aria-label="Sync from Delphi"

          style={{

            display: 'inline-flex',

            alignItems: 'center',

            gap: syncAge && !isLoading && !done ? 5 : 0,

            height: HEADER_TOOLBAR_CONTROL_HEIGHT,

            boxSizing: 'border-box',

            padding: syncAge && !isLoading && !done ? '0 10px' : '0 8px',

            borderRadius: 9999,

            background: 'var(--admin-bg)',

            border: '1px solid var(--admin-border)',

            cursor: isLoading ? 'wait' : 'pointer',

            opacity: isLoading ? 0.6 : 1,

          }}

        >

          <RefreshCw

            size={12}

            color={done ? '#22c55e' : 'var(--admin-muted)'}

            style={isLoading ? { animation: 'spin 1s linear infinite' } : undefined}

          />

          {syncAge && !isLoading && !done ? (

            <span style={{ font: '500 11px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>

              {syncAge}

            </span>

          ) : null}

        </button>

      )}



      <NotificationBellTrigger activePropertyName={selectedPropertyNames[0] ?? activeProperty} />

    </>

  );



  if (twoRowBookingsHeader) {

    return (

      <header

        className="app-shell-header app-shell-header--bookings-toolbar"

        style={{

          background: 'var(--admin-surface)',

          borderBottom: '1px solid var(--admin-border)',

          flexShrink: 0,

        }}

      >

        <div className="app-shell-header-row1">

          {titleBlock}

          <div style={{ flex: 1, minWidth: 0 }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>{toolbarRight}</div>

        </div>

        <CsBookingsToolbarRow2 {...listFilters} />

      </header>

    );

  }



  return (

    <header

      className="app-shell-header"

      style={{

        height: 48,

        display: 'flex',

        alignItems: 'center',

        gap: 10,

        padding: '0 24px',

        background: 'var(--admin-surface)',

        borderBottom: '1px solid var(--admin-border)',

        flexShrink: 0,

      }}

    >

      {titleBlock}

      <div style={{ flex: 1, minWidth: 0 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>{toolbarRight}</div>

    </header>

  );

};



export default AppHeader;


