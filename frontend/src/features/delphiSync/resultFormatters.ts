import type { DocumentTemplatePullResult } from '@/types/bookingMirror';

export type WorkbookSyncResult = {
  records_fetched: number;
  properties_upserted: number;
  properties_catalog_pulled: number;
  catalog_warnings: string[];
};

export type BookingsSyncResult = {
  records_fetched: number;
  bookings_upserted: number;
  events_upserted: number;
  event_items_upserted?: number;
  beo_documents_upserted?: number;
};

export function formatWorkbookResult(r: WorkbookSyncResult): string {
  const parts = [
    `Fetched ${r.records_fetched}`,
    `Upserted ${r.properties_upserted}`,
    `Catalog pulled ${r.properties_catalog_pulled}`,
  ];
  if (r.catalog_warnings.length > 0) {
    parts.push(`Warnings: ${r.catalog_warnings.slice(0, 3).join('; ')}${r.catalog_warnings.length > 3 ? '…' : ''}`);
  }
  return parts.join(' · ');
}

export function formatCatalogResult(r: DocumentTemplatePullResult): string {
  return [
    `Templates ${r.templates_queried} (${r.rows_upserted} rows)`,
    `Items ${r.items_queried ?? 0} (${r.item_rows_upserted ?? 0})`,
    `Sections ${r.sections_queried ?? 0} (${r.section_rows_upserted ?? 0})`,
    `Rev classes ${r.rev_class_queried ?? 0} (${r.rev_class_rows_upserted ?? 0})`,
    r.warnings.length ? `Warnings: ${r.warnings.slice(0, 2).join('; ')}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

export function formatBookingsResult(r: BookingsSyncResult): string {
  return [
    `Fetched ${r.records_fetched}`,
    `Bookings ${r.bookings_upserted}`,
    `Events ${r.events_upserted}`,
    `Items ${r.event_items_upserted ?? 0}`,
    `BEO ${r.beo_documents_upserted ?? 0}`,
  ].join(' · ');
}
