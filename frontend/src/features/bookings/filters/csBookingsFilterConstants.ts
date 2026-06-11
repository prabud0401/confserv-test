/** CS booking list bucket tabs (Barath / Sales pattern). */
export type BookingBucket = 'definite' | 'prospect' | 'archive';

export const CS_BOOKING_BUCKET_OPTIONS: { key: BookingBucket; label: string }[] = [
  { key: 'definite', label: 'Definite' },
  { key: 'prospect', label: 'Prospect' },
  { key: 'archive', label: 'Archive' },
];

export const DEFAULT_BOOKING_BUCKET: BookingBucket = 'definite';

/** Terminal extraction job statuses → Archive tab. */
export const ARCHIVE_EXTRACTION_STATUSES = new Set(['COMPLETE', 'FAILED']);

/** Booking stage keys for legacy column mapping (Delphi status labels). */
export const CS_BOOKING_STAGE_OPTIONS = [
  { key: 'prospect', label: 'Prospect' },
  { key: 'tentative', label: 'Tentative' },
  { key: 'definite', label: 'Definite' },
  { key: 'lost', label: 'Lost' },
  { key: 'turn_down', label: 'Turn down' },
] as const;

export type BookingStageKey = (typeof CS_BOOKING_STAGE_OPTIONS)[number]['key'];

export const DEFAULT_CS_STAGE_ON: Record<BookingStageKey, boolean> = {
  prospect: true,
  tentative: true,
  definite: true,
  lost: false,
  turn_down: false,
};
