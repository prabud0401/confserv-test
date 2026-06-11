import { LayoutGrid, ListTree, RefreshCw } from 'lucide-react';
import type { PropertyNavItem } from './PropertySidebar';

export function staffPropertyPath(basePath: string, section?: string): string {
  const base = `${basePath}/property`;
  if (!section || section === 'overview') return base;
  return `${base}/${section}`;
}

/** Inner nav when Property is selected in the main sidebar. */
export function buildPropertyNav(basePath: string): PropertyNavItem[] {
  const root = staffPropertyPath(basePath);
  return [
    { key: 'overview', label: 'Overview', icon: LayoutGrid, to: root },
    { key: 'catalog', label: 'Catalog', icon: ListTree, to: staffPropertyPath(basePath, 'catalog') },
    { key: 'sync', label: 'Delphi sync', icon: RefreshCw, to: staffPropertyPath(basePath, 'sync') },
  ];
}
