import type { DelphiFieldMappingCreate } from '@/types/rlmDelphiFieldMapping';

export function emptyDelphiMappingForm(): DelphiFieldMappingCreate {
  return {
    endpoint_name: '',
    attribute_api_name: '',
    compound_key: '',
    label: '',
    salesforce_type: '',
    description_for_ai_mapping: '',
    extractable_from_client_documents: true,
    is_active: true,
  };
}

export function suggestedCompoundKey(endpoint: string, attributeApi: string): string {
  const e = endpoint.trim();
  const a = attributeApi.trim();
  if (!e || !a) return '';
  return `${e}|${a}`;
}
