import React from 'react';
import CsBookingsBucketFilter from './CsBookingsBucketFilter';
import type { BookingBucket } from './csBookingsFilterConstants';

type Props = {
  bucket: BookingBucket;
  onBucketChange: (bucket: BookingBucket) => void;
  onArchivePastCheck?: () => void;
  archiveCheckBusy?: boolean;
};

/** Row 1: Definite / Prospect / Archive tabs only. */
const CsBookingsBucketBar: React.FC<Props> = ({
  bucket,
  onBucketChange,
  onArchivePastCheck,
  archiveCheckBusy,
}) => (
  <CsBookingsBucketFilter
    bucket={bucket}
    onChange={onBucketChange}
    onArchivePastCheck={onArchivePastCheck}
    archiveCheckBusy={archiveCheckBusy}
  />
);

export default CsBookingsBucketBar;
