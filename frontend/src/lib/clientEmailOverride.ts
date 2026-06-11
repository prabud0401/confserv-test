/** TODO: set to '' when ready to send portal emails to real booking contacts. */
export const CLIENT_EMAIL_OVERRIDE = 'prabudevau@blueoceansp.ai';

/** TODO: set to '' when ready to send client portal emails to assigned coordinators. */
export const STAFF_EMAIL_OVERRIDE = 'prabudevau@blueoceansp.ai';

export function clientRecipientEmail(bookingContactEmail?: string | null): string {
  const override = CLIENT_EMAIL_OVERRIDE.trim();
  if (override) return override;
  return bookingContactEmail?.trim() || '';
}

export function clientEmailOverrideActive(): boolean {
  return Boolean(CLIENT_EMAIL_OVERRIDE.trim());
}

export function staffRecipientEmail(assignedEmail?: string | null): string {
  const override = STAFF_EMAIL_OVERRIDE.trim();
  if (override) return override;
  return assignedEmail?.trim() || '';
}

export function staffEmailOverrideActive(): boolean {
  return Boolean(STAFF_EMAIL_OVERRIDE.trim());
}
