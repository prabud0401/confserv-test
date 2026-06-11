import React from 'react';
import ComingSoonPage from '@/pages/admin/ComingSoonPage';

const PropertyMergeItemsPage: React.FC = () => (
  <ComingSoonPage
    title="Merge catalog items"
    icon="Table"
    description="We are building a tool to find and merge duplicate-looking catalog items (same name, price, or section) into a single pickable item. Until then, use Catalog items to hide duplicates from the line item picker."
  />
);

export default PropertyMergeItemsPage;
