import type { LoggedInUser } from '@/store/userSlice';

export function profileInitials(user: LoggedInUser | null | undefined): string {
  if (!user) return '?';
  const fromName = ((user.first_name?.[0] ?? '') + (user.last_name?.[0] ?? '')).trim();
  if (fromName) return fromName.toUpperCase();
  return (user.email?.[0] ?? '?').toUpperCase();
}

export function profileDisplayName(user: LoggedInUser | null | undefined): string {
  if (!user) return 'User';
  const full = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
  return full || user.email || 'User';
}
