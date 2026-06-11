import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import InitiateModal from '@/components/shared/InitiateModal';
import {
  useEnsureSessionLinkMutation,
  useGetBookingDetailQuery,
  useGetBookingJobForBookingQuery,
  useListEventsForBookingQuery,
} from '@/services/bookingEventsApi';

type InitiatePortalLinkContextValue = {
  openInitiatePortalLink: (mirrorBookingId: number) => void;
};

const InitiatePortalLinkContext = createContext<InitiatePortalLinkContextValue | null>(null);

function mirrorBookingIdFromPath(pathname: string): number | null {
  const match = pathname.match(/\/bookings(?:\/events)?\/(\d+)/);
  if (!match) return null;
  const id = Number(match[1]);
  return Number.isFinite(id) && id > 0 ? id : null;
}

function canInitiateJobStatus(status: string | undefined): boolean {
  return ['PENDING', 'FAILED'].includes((status || 'PENDING').toUpperCase());
}

const InitiatePortalLinkModalHost: React.FC<{
  bookingId: number;
  onClose: () => void;
}> = ({ bookingId, onClose }) => {
  const { data: booking } = useGetBookingDetailQuery(bookingId);
  const { data: bookingJobQuery } = useGetBookingJobForBookingQuery(bookingId);
  const { data: events = [] } = useListEventsForBookingQuery(bookingId);
  const [ensureLink] = useEnsureSessionLinkMutation();
  const [resolvedJob, setResolvedJob] = useState(bookingJobQuery);
  const bookingJob = resolvedJob ?? bookingJobQuery;

  useEffect(() => {
    if (bookingJobQuery) setResolvedJob(bookingJobQuery);
  }, [bookingJobQuery]);

  useEffect(() => {
    if (!bookingJob?.id || !canInitiateJobStatus(bookingJob.status)) return;
    void (async () => {
      try {
        const updated = await ensureLink(bookingJob.id).unwrap();
        setResolvedJob(updated);
      } catch {
        // non-fatal — modal can still open
      }
    })();
  }, [bookingJob?.id, bookingJob?.status, ensureLink]);

  if (!booking || !bookingJob?.id) return null;

  return (
    <InitiateModal
      open
      onClose={onClose}
      booking={booking}
      jobId={bookingJob.id}
      events={events}
      bookingJob={bookingJob}
    />
  );
};

export function InitiatePortalLinkProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeBookingId, setActiveBookingId] = useState<number | null>(null);

  const close = useCallback(() => setActiveBookingId(null), []);

  const openInitiatePortalLink = useCallback(
    async (mirrorBookingId: number) => {
      if (!mirrorBookingId) return;
      setActiveBookingId(mirrorBookingId);
    },
    [],
  );

  useEffect(() => {
    if (searchParams.get('initiate') !== '1') return;
    const id = mirrorBookingIdFromPath(location.pathname);
    if (!id) return;
    setSearchParams({}, { replace: true });
    void openInitiatePortalLink(id);
  }, [searchParams, location.pathname, setSearchParams, openInitiatePortalLink]);

  const value = useMemo(
    () => ({ openInitiatePortalLink: (id: number) => void openInitiatePortalLink(id) }),
    [openInitiatePortalLink],
  );

  return (
    <InitiatePortalLinkContext.Provider value={value}>
      {children}
      {activeBookingId != null ? (
        <InitiatePortalLinkModalHost bookingId={activeBookingId} onClose={close} />
      ) : null}
    </InitiatePortalLinkContext.Provider>
  );
}

export function useInitiatePortalLink(): InitiatePortalLinkContextValue {
  const ctx = useContext(InitiatePortalLinkContext);
  if (!ctx) {
    throw new Error('useInitiatePortalLink must be used within InitiatePortalLinkProvider');
  }
  return ctx;
}
