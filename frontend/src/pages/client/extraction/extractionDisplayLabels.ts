/** Strip Delphi catalog decoration (leading/trailing asterisks) for review UI. */
export function formatExtractionItemLabel(name: string | null | undefined): string {
  if (!name) return '';
  return name.replace(/^\*+|\*+$/g, '').trim();
}
