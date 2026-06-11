import type { EventItemChangelogEntry } from '@/types/bookingMirror';

export type Reviewer = 'admin' | 'client';
export type FieldReviewStatus = 'none' | 'pending' | 'approved' | 'rejected';
export type ApprovalSlotStatus = 'none' | 'pending' | 'approved' | 'rejected';

export const CHANGELOG_SOURCE_LABELS: Record<string, string> = {
  delphi: 'Delphi',
  ai: 'AI',
  manual: 'Manual',
  review: 'Review',
  client: 'Client',
  reject: 'Rejected',
  client_reject: 'Rejected',
  admin: 'Admin',
  admin_approve: 'Admin approved',
  client_approve: 'Client approved',
};

export const ADMIN_EDIT_SOURCES = new Set(['manual', 'admin']);
export const CLIENT_EDIT_SOURCES = new Set(['client']);

export const APPROVE_MARKERS: Record<Reviewer, string> = {
  admin: 'admin_approve',
  client: 'client_approve',
};

export const REJECT_MARKERS: Record<Reviewer, string> = {
  admin: 'reject',
  client: 'client_reject',
};

export function isApprovalMarker(changedBy: string): boolean {
  return changedBy === 'admin_approve' || changedBy === 'client_approve';
}

export function isRejectMarker(changedBy: string): boolean {
  return changedBy === 'reject' || changedBy === 'client_reject';
}

export function isSubstantiveChange(changedBy: string): boolean {
  return ADMIN_EDIT_SOURCES.has(changedBy) || CLIENT_EDIT_SOURCES.has(changedBy);
}

export function reviewerForEntry(entry: EventItemChangelogEntry): Reviewer | null {
  if (entry.changed_by === 'client') return 'admin';
  if (ADMIN_EDIT_SOURCES.has(entry.changed_by)) return 'client';
  return null;
}

export function isUnreviewedEntryForReviewer(
  entry: EventItemChangelogEntry,
  itemChangelog: EventItemChangelogEntry[],
  reviewer: Reviewer,
): boolean {
  if (reviewerForEntry(entry) !== reviewer) return false;
  if (isApprovalMarker(entry.changed_by) || isRejectMarker(entry.changed_by)) return false;

  const later = itemChangelog.filter(
    (e) =>
      e.field_name === entry.field_name &&
      e.changed_at > entry.changed_at &&
      e.id !== entry.id,
  );

  if (later.some((e) => e.changed_by === APPROVE_MARKERS[reviewer])) return false;
  if (later.some((e) => e.changed_by === REJECT_MARKERS[reviewer])) return false;
  if (reviewer === 'admin' && later.some((e) => ADMIN_EDIT_SOURCES.has(e.changed_by))) return false;
  if (reviewer === 'client' && later.some((e) => CLIENT_EDIT_SOURCES.has(e.changed_by))) return false;

  return true;
}

export function countUnreviewedForReviewer(
  itemChangelog: EventItemChangelogEntry[],
  reviewer: Reviewer,
): number {
  return itemChangelog.filter((e) => isUnreviewedEntryForReviewer(e, itemChangelog, reviewer)).length;
}

/** Count field changes awaiting Approve/Reject for a reviewer across all items in a booking. */
export function countUnreviewedForReviewerInEntries(
  entries: EventItemChangelogEntry[],
  reviewer: Reviewer,
): number {
  const byItem = new Map<number, EventItemChangelogEntry[]>();
  for (const entry of entries) {
    const list = byItem.get(entry.event_item_id);
    if (list) list.push(entry);
    else byItem.set(entry.event_item_id, [entry]);
  }
  let total = 0;
  for (const itemChangelog of byItem.values()) {
    total += countUnreviewedForReviewer(itemChangelog, reviewer);
  }
  return total;
}

export function hasUnreviewedForReviewer(
  itemChangelog: EventItemChangelogEntry[],
  reviewer: Reviewer,
): boolean {
  return countUnreviewedForReviewer(itemChangelog, reviewer) > 0;
}

export function latestSubstantiveFieldEntry(
  fieldKey: string,
  itemChangelog: EventItemChangelogEntry[],
): EventItemChangelogEntry | null {
  return (
    itemChangelog
      .filter((e) => e.field_name === fieldKey && isSubstantiveChange(e.changed_by))
      .sort((a, b) => b.changed_at.localeCompare(a.changed_at))[0] ?? null
  );
}

export function getFieldDualApproval(
  fieldKey: string,
  itemChangelog: EventItemChangelogEntry[],
): { admin: ApprovalSlotStatus; client: ApprovalSlotStatus } {
  const latest = latestSubstantiveFieldEntry(fieldKey, itemChangelog);
  if (!latest) {
    return { admin: 'none', client: 'none' };
  }

  const after = itemChangelog.filter(
    (e) => e.field_name === fieldKey && e.changed_at > latest.changed_at,
  );

  const slot = (party: Reviewer): ApprovalSlotStatus => {
    if (after.some((e) => e.changed_by === REJECT_MARKERS[party])) return 'rejected';
    if (after.some((e) => e.changed_by === APPROVE_MARKERS[party])) return 'approved';
    return 'pending';
  };

  if (latest.changed_by === 'client') {
    return { admin: slot('admin'), client: 'approved' };
  }
  if (ADMIN_EDIT_SOURCES.has(latest.changed_by)) {
    return { admin: 'approved', client: slot('client') };
  }
  return { admin: 'none', client: 'none' };
}

export function getFieldReviewStatusForViewer(
  fieldKey: string,
  itemChangelog: EventItemChangelogEntry[],
  viewer: Reviewer,
): FieldReviewStatus {
  const dual = getFieldDualApproval(fieldKey, itemChangelog);
  if (dual.admin === 'none' && dual.client === 'none') return 'none';

  const latest = latestSubstantiveFieldEntry(fieldKey, itemChangelog);
  if (!latest) return 'none';

  const needsReviewFrom = reviewerForEntry(latest);
  if (needsReviewFrom === viewer && isUnreviewedEntryForReviewer(latest, itemChangelog, viewer)) {
    return 'pending';
  }

  if (dual[viewer] === 'rejected') return 'rejected';
  if (dual.admin === 'approved' && dual.client === 'approved') return 'approved';
  if (dual[viewer] === 'approved') return 'approved';
  if (dual[viewer] === 'pending') return 'pending';

  return 'none';
}

export function hasRejectedChangesForViewer(
  itemChangelog: EventItemChangelogEntry[],
  viewer: Reviewer,
): boolean {
  const fields = new Set(itemChangelog.map((e) => e.field_name));
  for (const fieldKey of fields) {
    if (getFieldReviewStatusForViewer(fieldKey, itemChangelog, viewer) === 'rejected') return true;
  }
  return false;
}
