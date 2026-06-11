import type { EventItemCreatePayload, PropertyItemRow, SectionRevClassRow } from '@/types/bookingMirror';
import {
  itemMatchesSection,
  revClassKeysForSection,
} from '@/lib/propertySectionCatalog';

export type CatalogPickResult = {
  filteredItems: PropertyItemRow[];
  usingFullCatalog: boolean;
};

export function catalogItemsForSection(
  sectionName: string,
  catalog: PropertyItemRow[],
  revClasses: SectionRevClassRow[],
): CatalogPickResult {
  if (!sectionName) return { filteredItems: [], usingFullCatalog: false };
  const revKeys = revClassKeysForSection(sectionName, revClasses);
  const matched = catalog.filter((item) => itemMatchesSection(item, sectionName, revKeys));
  if (matched.length > 0) {
    return { filteredItems: matched, usingFullCatalog: false };
  }
  return { filteredItems: catalog, usingFullCatalog: true };
}

export type AddLineItemFormState = {
  item_name: string;
  description: string;
  item_type: string;
  booked_quantity: string;
  unit_price: string;
  serving_unit: string;
  sold_by_unit: string;
  revenue_classification: string;
  service_start_time: string;
  service_end_time: string;
  admin_charge: string;
  gratuity: string;
  sort_order: string;
};

export const EMPTY_ADD_LINE_ITEM_FORM: AddLineItemFormState = {
  item_name: '',
  description: '',
  item_type: '',
  booked_quantity: '',
  unit_price: '',
  serving_unit: '',
  sold_by_unit: '',
  revenue_classification: '',
  service_start_time: '',
  service_end_time: '',
  admin_charge: '',
  gratuity: '',
  sort_order: '',
};

function numOrUndefined(v: string): number | undefined {
  const trimmed = v.trim();
  if (!trimmed) return undefined;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : undefined;
}

export function applyCatalogItemToAddForm(
  form: AddLineItemFormState,
  item: PropertyItemRow,
): AddLineItemFormState {
  return {
    ...form,
    item_name: item.item_name ?? '',
    description: stripHtml(item.description ?? item.rich_description ?? ''),
    item_type: item.item_type ?? '',
    unit_price: item.unit_price != null ? String(item.unit_price) : '',
    serving_unit: item.serving_unit ?? '',
    sold_by_unit: item.sold_by_unit ?? '',
    revenue_classification: item.revenue_classification ?? '',
    admin_charge: item.admin_charge != null ? String(item.admin_charge) : '',
    gratuity: item.gratuity != null ? String(item.gratuity) : '',
  };
}

export function buildCreatePayloadFromCatalog(
  mirrorEventId: number,
  sectionName: string,
  catalogItem: PropertyItemRow,
): EventItemCreatePayload {
  return addFormToCreatePayload(
    mirrorEventId,
    sectionName,
    applyCatalogItemToAddForm(EMPTY_ADD_LINE_ITEM_FORM, catalogItem),
  );
}

export function addFormToCreatePayload(
  mirrorEventId: number,
  sectionName: string,
  form: AddLineItemFormState,
): EventItemCreatePayload {
  const itemName = form.item_name.trim();
  return {
    mirror_event_id: mirrorEventId,
    item_name: itemName,
    beo_section: sectionName.trim() || undefined,
    description: form.description.trim() || undefined,
    item_type: form.item_type.trim() || undefined,
    booked_quantity: numOrUndefined(form.booked_quantity),
    unit_price: numOrUndefined(form.unit_price),
    serving_unit: form.serving_unit.trim() || undefined,
    sold_by_unit: form.sold_by_unit.trim() || undefined,
    revenue_classification: form.revenue_classification.trim() || undefined,
    service_start_time: form.service_start_time.trim() || undefined,
    service_end_time: form.service_end_time.trim() || undefined,
    admin_charge: numOrUndefined(form.admin_charge),
    gratuity: numOrUndefined(form.gratuity),
    sort_order: numOrUndefined(form.sort_order),
  };
}

export const EVENT_ITEM_FIELD_LABELS: Record<string, string> = {
  item_name: 'Item name',
  beo_section: 'Section',
  description: 'Description',
  item_type: 'Item type',
  booked_quantity: 'Booked qty',
  unit_price: 'Unit price',
  serving_unit: 'Serving unit',
  sold_by_unit: 'Sold by unit',
  revenue_classification: 'Revenue class',
  service_start_time: 'Service start',
  service_end_time: 'Service end',
  admin_charge: 'Admin %',
  gratuity: 'Gratuity %',
  sort_order: 'Sort order',
};

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
