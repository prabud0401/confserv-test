export interface DelphiFieldMapping {
  id: number;
  endpoint_name: string;
  attribute_api_name: string;
  compound_key: string;
  label: string;
  salesforce_type: string;
  description_for_ai_mapping: string;
  extractable_from_client_documents: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type DelphiFieldMappingCreate = Omit<
  DelphiFieldMapping,
  'id' | 'created_at' | 'updated_at'
>;

export type DelphiFieldMappingUpdate = Partial<
  Omit<DelphiFieldMapping, 'id' | 'created_at' | 'updated_at'>
>;
