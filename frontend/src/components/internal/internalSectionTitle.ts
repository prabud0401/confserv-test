/** Labels shown in the management shell header chip for each route. */
export function internalSectionTitle(pathname: string): string {
  const tableMatch = pathname.match(/^\/manage\/tables\/([^/?]+)/);
  if (tableMatch) return tableMatch[1].replace(/_/g, ' ');
  if (pathname.startsWith('/manage/properties')) {
    return 'Properties';
  }
  if (pathname.startsWith('/manage/rlm_delphi_field_mapping')) {
    return 'Delphi field mapping';
  }
  if (pathname.startsWith('/manage/users')) {
    return 'User Access';
  }
  if (pathname.startsWith('/manage/bookings')) {
    return 'Bookings';
  }
  return 'Management';
}
