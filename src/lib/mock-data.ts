
export interface BookingContext {
  id: string;
  eventName: string;
  clientName: string;
  date: string;
  location: string;
  status: 'Draft' | 'Confirmed' | 'Review' | 'Finalized';
  cutoffDate: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: 'Food' | 'Beverage' | 'AV' | 'Setup';
  price: number;
  description: string;
}

export interface DiffChange {
  field: string;
  oldValue: string;
  newValue: string;
  type: 'addition' | 'deletion' | 'modification';
}

export const mockBookings: BookingContext[] = [
  {
    id: 'B-1002',
    eventName: 'Global Tech Summit 2025',
    clientName: 'Aetheris Corp',
    date: '2025-06-15',
    location: 'Grand Ballroom A',
    status: 'Review',
    cutoffDate: '2025-06-01',
  },
  {
    id: 'B-1003',
    eventName: 'Annual Investors Dinner',
    clientName: 'Nexus Equity',
    date: '2025-07-10',
    location: 'Skyline Terrace',
    status: 'Draft',
    cutoffDate: '2025-07-03',
  }
];

export const menuCatalog: CatalogItem[] = [
  { id: 'F-001', name: 'Continental Breakfast', category: 'Food', price: 25, description: 'Assorted pastries, seasonal fruits, coffee and tea.' },
  { id: 'F-002', name: 'Plated Salmon Dinner', category: 'Food', price: 65, description: 'Pan-seared salmon with asparagus and quinoa.' },
  { id: 'B-001', name: 'Premium Open Bar', category: 'Beverage', price: 45, description: 'House spirits, craft beers, and selected wines.' },
  { id: 'A-001', name: 'Projector & Screen', category: 'AV', price: 250, description: '4K laser projector and 120-inch dropdown screen.' },
  { id: 'S-001', name: 'U-Shape Boardroom', category: 'Setup', price: 0, description: 'Formal U-shape table configuration for meetings.' }
];

export const mockDiffs: DiffChange[] = [
  { field: 'Beverage Package', oldValue: 'Standard Open Bar', newValue: 'Premium Open Bar', type: 'modification' },
  { field: 'AV Equipment', oldValue: '', newValue: 'Wireless Microphone System', type: 'addition' },
  { field: 'Guest Count', oldValue: '150', newValue: '120', type: 'deletion' }
];

export const mockTickets = [
  { id: 'T-501', subject: 'Inquiry about AV limits', status: 'open', priority: 'high' },
  { id: 'T-502', subject: 'Dietary restriction update', status: 'pending', priority: 'medium' }
];
