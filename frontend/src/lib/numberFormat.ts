/** US-grouped amount with currency symbol on the right (e.g. "12,345 $"). */
export function formatUSCurrencySuffix(value: number): string {
  const amount = value.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return `${amount} $`;
}
