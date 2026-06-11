import React, { useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useStaffPrefix } from '@/contexts/StaffPrefixContext';
import { staffPropertyPath } from './propertyNav';
import PropertyDetailCard from '@/features/settings/PropertyDetailCard';
import PropertyLinkedTables from '@/features/settings/PropertyLinkedTables';
import type { LinkedTableEntry } from '@/features/settings/PropertyLinkedTables';
import {
  useListMirrorBookingsFullQuery,
  useListBookingJobsQuery,
  useListDocumentTemplatesForPropertyQuery,
  useListPropertyItemsForPropertyQuery,
  useListDocumentSectionsForPropertyQuery,
  useListSectionRevClassesForPropertyQuery,
} from '@/services/bookingEventsApi';
import type { PropertySettingsOutletContext } from './propertySettingsContext';
import { useMultiPropertyEndpointQuery } from './useMultiPropertyEndpointQuery';

const PropertySettingsOverviewPage: React.FC = () => {
  const { basePath } = useStaffPrefix();
  const { scope } = useOutletContext<PropertySettingsOutletContext>();
  const root = staffPropertyPath(basePath);
  const singleId = scope.isSingleProperty && scope.singleProperty ? scope.singleProperty.id : 0;
  const useSingle = scope.isSingleProperty && singleId > 0;

  const { data: bookings = [], isLoading: bookingsLoading } = useListMirrorBookingsFullQuery();
  const { data: jobs = [], isLoading: jobsLoading } = useListBookingJobsQuery();

  const { data: templatesSingle = [], isLoading: tplSingleLoading } = useListDocumentTemplatesForPropertyQuery(
    singleId,
    { skip: !useSingle },
  );
  const { data: itemsSingle = [], isLoading: itemsSingleLoading } = useListPropertyItemsForPropertyQuery(
    singleId,
    { skip: !useSingle },
  );
  const { data: sectionsSingle = [], isLoading: secSingleLoading } = useListDocumentSectionsForPropertyQuery(
    singleId,
    { skip: !useSingle },
  );
  const { data: revSingle = [], isLoading: revSingleLoading } = useListSectionRevClassesForPropertyQuery(
    singleId,
    { skip: !useSingle },
  );

  const { rows: templatesMulti, isLoading: tplMultiLoading } = useMultiPropertyEndpointQuery(
    'listDocumentTemplatesForProperty',
    useSingle ? [] : scope.propertyIds,
  );
  const { rows: itemsMulti, isLoading: itemsMultiLoading } = useMultiPropertyEndpointQuery(
    'listPropertyItemsForProperty',
    useSingle ? [] : scope.propertyIds,
  );
  const { rows: sectionsMulti, isLoading: secMultiLoading } = useMultiPropertyEndpointQuery(
    'listDocumentSectionsForProperty',
    useSingle ? [] : scope.propertyIds,
  );
  const { rows: revMulti, isLoading: revMultiLoading } = useMultiPropertyEndpointQuery(
    'listSectionRevClassesForProperty',
    useSingle ? [] : scope.propertyIds,
  );

  const templates = useSingle ? templatesSingle : templatesMulti;
  const items = useSingle ? itemsSingle : itemsMulti;
  const sections = useSingle ? sectionsSingle : sectionsMulti;
  const revClasses = useSingle ? revSingle : revMulti;
  const tplLoading = useSingle ? tplSingleLoading : tplMultiLoading;
  const itemsLoading = useSingle ? itemsSingleLoading : itemsMultiLoading;
  const secLoading = useSingle ? secSingleLoading : secMultiLoading;
  const rcLoading = useSingle ? revSingleLoading : revMultiLoading;

  const propertyIdSet = useMemo(() => new Set(scope.propertyIds), [scope.propertyIds]);

  const propertyBookings = useMemo(
    () => bookings.filter((b) => b.mirror_property_id != null && propertyIdSet.has(b.mirror_property_id)),
    [bookings, propertyIdSet],
  );

  const propertyJobs = useMemo(
    () => jobs.filter((j) => j.mirror_booking_id && propertyBookings.some((b) => b.id === j.mirror_booking_id)),
    [jobs, propertyBookings],
  );

  const linkedTables: LinkedTableEntry[] = useMemo(
    () => [
      { key: 'bookings', label: 'Bookings', description: 'Mirrored bookings from Delphi', count: propertyBookings.length, isLoading: bookingsLoading },
      { key: 'jobs', label: 'Booking Jobs', description: 'Processing jobs for bookings', count: propertyJobs.length, isLoading: jobsLoading },
      { key: 'templates', label: 'Document Templates', description: 'BEO / banquet check templates', count: templates.length, isLoading: tplLoading },
      {
        key: 'catalog',
        label: 'Catalog',
        description: `${sections.length} sections · ${items.length} items`,
        count: items.length,
        isLoading: itemsLoading || secLoading,
        to: `${root}/catalog`,
      },
      {
        key: 'sync',
        label: 'Delphi sync',
        description: 'Pull property, catalog, and bookings from Delphi',
        count: null,
        isLoading: false,
        to: `${root}/sync`,
      },
      { key: 'revClasses', label: 'Section Revenue Classes', description: 'Section ↔ revenue class mapping', count: revClasses.length, isLoading: rcLoading },
    ],
    [
      propertyBookings,
      propertyJobs,
      templates,
      items,
      sections,
      revClasses,
      bookingsLoading,
      jobsLoading,
      tplLoading,
      itemsLoading,
      secLoading,
      rcLoading,
      root,
    ],
  );

  return (
    <>
      <PropertyLinkedTables tables={linkedTables} />
      {scope.singleProperty ? (
        <>
          <div
            style={{
              font: '600 9px/1 var(--font-mono)',
              letterSpacing: '.12em',
              textTransform: 'uppercase',
              color: 'var(--admin-dim)',
              margin: '16px 0 8px',
            }}
          >
            Property Details
          </div>
          <PropertyDetailCard property={scope.singleProperty} />
        </>
      ) : null}
    </>
  );
};

export default PropertySettingsOverviewPage;
