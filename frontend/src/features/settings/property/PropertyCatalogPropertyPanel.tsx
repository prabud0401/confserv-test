import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp } from 'lucide-react';
import {
  staffNavPanelStyle,
  staffPanelBarStyle,
  staffSettingsNavItemStyle,
} from '@/components/shell/staffPanelLayout';
import {
  buildCatalogPortalConfigMaps,
  sectionConfigForName,
  sortSectionBuckets,
} from '@/lib/catalogPortalConfig';
import { canonicalSectionCompareKey } from '@/lib/propertySectionCatalog';
import { AdminTable } from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';
import { formatUSDateTime } from '@/lib/dateFormat';
import {
  useCreatePropertyCatalogMergeMutation,
  useDeletePropertyCatalogMergeMutation,
  useGetPropertyCatalogConfigQuery,
  useGetPropertyCatalogMergesQuery,
  useListDocumentSectionsForPropertyQuery,
  useListPropertyCatalogMergeHistoryQuery,
  useListPropertyItemsForPropertyQuery,
  useListSectionRevClassesForPropertyQuery,
  useReorderPropertyCatalogSectionsMutation,
  usePatchPropertyCatalogSectionMutation,
  useBulkPatchPropertyCatalogItemsMutation,
} from '@/services/bookingEventsApi';
import type { ItemConfigPatchPayload, SectionConfigPatchPayload } from '@/types/bookingMirror';
import type { CatalogMergeGroupRow, PropertyItemRow } from '@/types/bookingMirror';
import {
  isCatalogNoteItem,
  isDocumentSectionVisibleInPortal,
  isPropertyItemVisibleInPortal,
} from '@/lib/propertyCatalogVisibility';
import {
  setPropertyDocumentSectionDisabled,
} from '@/lib/propertyCatalogOverrides';
import { buildSectionCatalogBuckets, type SectionCatalogBucket } from '@/lib/propertySectionCatalog';
import { usePropertyCatalogOverrides } from '@/hooks/usePropertyCatalogOverrides';
import { notifyError, notifySuccess } from '@/lib/notify';
import { propertySettingsCardStyle } from './propertySettingsStyles';
import PropertyCatalogPullButton from './PropertyCatalogPullButton';

type Props = {
  propertyId: number;
  propertyName: string;
  search: string;
  canMerge: boolean;
  defaultExpanded?: boolean;
  /** Multi-property list: hotel row collapsed until expanded */
  collapsible?: boolean;
  showPullButton?: boolean;
};

function itemMatchesSearch(item: PropertyItemRow, q: string): boolean {
  if (!q) return true;
  return [item.item_name, item.beo_section, item.item_type, item.item_category_name]
    .some((v) => (v ?? '').toLowerCase().includes(q));
}

const PropertyCatalogPropertyPanel: React.FC<Props> = ({
  propertyId,
  propertyName,
  search,
  canMerge,
  defaultExpanded: _defaultExpanded = true,
  collapsible = false,
  showPullButton = false,
}) => {
  usePropertyCatalogOverrides(propertyId);

  const { data: items = [], isLoading: itemsLoading } = useListPropertyItemsForPropertyQuery(propertyId);
  const { data: sections = [], isLoading: sectionsLoading } = useListDocumentSectionsForPropertyQuery(propertyId);
  const { data: revClasses = [] } = useListSectionRevClassesForPropertyQuery(propertyId);
  const { data: mergeState } = useGetPropertyCatalogMergesQuery(propertyId);
  const { data: history = [] } = useListPropertyCatalogMergeHistoryQuery(propertyId, { skip: !canMerge });
  const [createMerge, { isLoading: merging }] = useCreatePropertyCatalogMergeMutation();
  const [deleteMerge, { isLoading: unmerging }] = useDeletePropertyCatalogMergeMutation();

  const [activeSectionName, setActiveSectionName] = useState('');
  const [propertyExpanded, setPropertyExpanded] = useState(!collapsible);
  const { data: portalConfig } = useGetPropertyCatalogConfigQuery(propertyId);
  const [reorderSections, { isLoading: reordering }] = useReorderPropertyCatalogSectionsMutation();
  const [patchSection] = usePatchPropertyCatalogSectionMutation();
  const [bulkPatchItems] = useBulkPatchPropertyCatalogItemsMutation();
  const portalMaps = useMemo(
    () =>
      portalConfig
        ? buildCatalogPortalConfigMaps(portalConfig.sections, portalConfig.items)
        : undefined,
    [portalConfig],
  );
  const [selectedBySection, setSelectedBySection] = useState<Record<string, number[]>>({});
  const [canonicalBySection, setCanonicalBySection] = useState<Record<string, number>>({});
  const [showHistory, setShowHistory] = useState(false);

  const q = search.trim().toLowerCase();
  const mergeHiddenIds = useMemo(() => new Set(mergeState?.hidden_item_ids ?? []), [mergeState?.hidden_item_ids]);
  const groups = mergeState?.groups ?? [];

  const visibleItems = useMemo(
    () => items.filter((item) => !isCatalogNoteItem(item)),
    [items],
  );

  const buckets = useMemo(
    () => buildSectionCatalogBuckets(sections, visibleItems, revClasses),
    [sections, visibleItems, revClasses],
  );

  const sortedBuckets = useMemo(
    () => sortSectionBuckets(buckets, portalConfig?.sections ?? []),
    [buckets, portalConfig?.sections],
  );

  useEffect(() => {
    if (!sortedBuckets.length) {
      setActiveSectionName('');
      return;
    }
    if (!activeSectionName || !sortedBuckets.some((b) => b.sectionName === activeSectionName)) {
      setActiveSectionName(sortedBuckets[0].sectionName);
    }
  }, [propertyId, sortedBuckets, activeSectionName]);

  useEffect(() => {
    if (!q) return;
    for (const b of sortedBuckets) {
      if (b.items.some((item) => itemMatchesSearch(item, q))) {
        setActiveSectionName(b.sectionName);
        break;
      }
    }
  }, [q, sortedBuckets]);

  const groupByItemId = useMemo(() => {
    const map = new Map<number, CatalogMergeGroupRow>();
    for (const group of groups) {
      for (const id of group.member_item_ids) map.set(id, group);
    }
    return map;
  }, [groups]);

  const moveSection = async (index: number, dir: -1 | 1) => {
    const configs = portalConfig?.sections ?? [];
    const keys = sortedBuckets.map(
      (b) =>
        sectionConfigForName(b.sectionName, portalMaps!, configs)?.section_key ??
        canonicalSectionCompareKey(b.sectionName),
    );
    const j = index + dir;
    if (j < 0 || j >= keys.length) return;
    const next = [...keys];
    [next[index], next[j]] = [next[j], next[index]];
    try {
      await reorderSections({ propertyId, body: { section_keys: next } }).unwrap();
    } catch {
      notifyError('Could not reorder sections.');
    }
  };

  const toggleItemSelect = (sectionName: string, itemId: number) => {
    setSelectedBySection((prev) => {
      const current = prev[sectionName] ?? [];
      const nextIds = current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId];
      const next = { ...prev, [sectionName]: nextIds };
      if (nextIds.length > 0 && !nextIds.includes(canonicalBySection[sectionName] ?? 0)) {
        setCanonicalBySection((c) => ({ ...c, [sectionName]: nextIds[0] }));
      }
      return next;
    });
  };

  const runMerge = async (sectionName: string) => {
    const memberIds = selectedBySection[sectionName] ?? [];
    const canonicalId = canonicalBySection[sectionName] ?? memberIds[0];
    if (memberIds.length < 2) {
      notifyError('Select at least two items to merge.');
      return;
    }
    try {
      await createMerge({
        propertyId,
        body: { section_name: sectionName, canonical_item_id: canonicalId, member_item_ids: memberIds },
      }).unwrap();
      setSelectedBySection((prev) => ({ ...prev, [sectionName]: [] }));
      notifySuccess('Catalog items merged.');
    } catch (e) {
      notifyError(typeof e === 'object' && e && 'data' in e ? String((e as { data: unknown }).data) : 'Merge failed');
    }
  };

  const runUnmerge = async (groupId: number) => {
    try {
      await deleteMerge({ propertyId, groupId }).unwrap();
      notifySuccess('Merge group removed.');
    } catch {
      notifyError('Could not remove merge group.');
    }
  };

  const isLoading = itemsLoading || sectionsLoading;
  const itemCount = visibleItems.length;
  const visibleTotal = visibleItems.filter((item) =>
    isPropertyItemVisibleInPortal(propertyId, item, mergeHiddenIds),
  ).length;

  const catalogBody = isLoading ? (
    <div style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)', padding: 12 }}>
      Loading catalog…
    </div>
  ) : sortedBuckets.length === 0 ? (
    <div style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)', padding: 12 }}>
      No sections or catalog items. Pull templates from Delphi sync first.
    </div>
  ) : (
    <div style={{ display: 'flex', minHeight: 360, border: '1px solid var(--admin-border)', borderRadius: 10, overflow: 'hidden' }}>
      <nav style={staffNavPanelStyle}>
        <div style={{ ...staffPanelBarStyle('bottom'), font: '600 9px/1 var(--font-mono)', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--admin-dim)' }}>
          Sections
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          {sortedBuckets.map((bucket, idx) => {
            const active = bucket.sectionName === activeSectionName;
            return (
              <div key={bucket.sectionName} style={{ display: 'flex', alignItems: 'stretch' }}>
                {canMerge ? (
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 4, gap: 2 }}>
                    <button type="button" disabled={idx === 0 || reordering} onClick={() => void moveSection(idx, -1)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', opacity: idx === 0 ? 0.3 : 1 }} aria-label="Move section up">
                      <ChevronUp size={11} color="var(--admin-muted)" />
                    </button>
                    <button type="button" disabled={idx >= sortedBuckets.length - 1 || reordering} onClick={() => void moveSection(idx, 1)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', opacity: idx >= sortedBuckets.length - 1 ? 0.3 : 1 }} aria-label="Move section down">
                      <ChevronDown size={11} color="var(--admin-muted)" />
                    </button>
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => setActiveSectionName(bucket.sectionName)}
                  style={{
                    ...staffSettingsNavItemStyle,
                    flex: 1,
                    width: 'auto',
                    background: active ? 'var(--admin-bg)' : 'transparent',
                    color: active ? 'var(--accent-blue)' : 'var(--admin-text)',
                    border: 'none',
                    cursor: 'pointer',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{bucket.sectionName}</span>
                  <span style={{ font: '400 9px/1 var(--font-mono)', color: 'var(--admin-dim)', flexShrink: 0 }}>{bucket.items.length}</span>
                </button>
              </div>
            );
          })}
        </div>
      </nav>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', background: 'var(--admin-surface)' }}>
        {sortedBuckets
          .filter((b) => b.sectionName === activeSectionName)
          .map((bucket) => (
            <SectionPanel
              key={`${propertyId}-${bucket.sectionName}`}
              propertyId={propertyId}
              bucket={bucket}
              expanded
              onToggle={() => {}}
              search={q}
              mergeHiddenIds={mergeHiddenIds}
              groupByItemId={groupByItemId}
              groups={groups.filter((g) => g.section_name === bucket.sectionName)}
              canMerge={canMerge}
              selectedIds={selectedBySection[bucket.sectionName] ?? []}
              canonicalId={canonicalBySection[bucket.sectionName] ?? 0}
              onToggleSelect={(id) => toggleItemSelect(bucket.sectionName, id)}
              onCanonicalChange={(id) => setCanonicalBySection((c) => ({ ...c, [bucket.sectionName]: id }))}
              onMerge={() => void runMerge(bucket.sectionName)}
              onUnmerge={(groupId) => void runUnmerge(groupId)}
              merging={merging || unmerging}
              portalMaps={portalMaps}
              sectionConfigs={portalConfig?.sections}
              onPatchSection={(body) =>
                patchSection({
                  propertyId,
                  sectionKey:
                    sectionConfigForName(bucket.sectionName, portalMaps!, portalConfig?.sections ?? [])
                      ?.section_key ?? canonicalSectionCompareKey(bucket.sectionName),
                  body,
                })
              }
              onBulkPatchItems={(items) => bulkPatchItems({ propertyId, body: { items } })}
              flat
            />
          ))}
      </div>
    </div>
  );

  return (
    <div style={{ marginBottom: collapsible ? 8 : 16 }}>
      {propertyName ? (
        <div
          style={{
            ...propertySettingsCardStyle,
            padding: collapsible ? '8px 12px' : undefined,
            marginBottom: collapsible && propertyExpanded ? 8 : collapsible ? 0 : 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {collapsible ? (
              <button
                type="button"
                onClick={() => setPropertyExpanded((v) => !v)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  flex: 1,
                  minWidth: 0,
                  textAlign: 'left',
                }}
              >
                {propertyExpanded ? (
                  <ChevronDown size={14} color="var(--admin-muted)" />
                ) : (
                  <ChevronRight size={14} color="var(--admin-muted)" />
                )}
                <span style={{ font: '600 12px/1 var(--font-sans)', color: 'var(--admin-text)' }}>
                  {propertyName}
                </span>
                {!isLoading ? (
                  <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>
                    {visibleTotal}/{itemCount} items · {sortedBuckets.length} sections
                  </span>
                ) : null}
              </button>
            ) : (
              <div style={{ font: '600 12px/1 var(--font-sans)', color: 'var(--admin-text)', flex: 1 }}>
                {propertyName}
              </div>
            )}
            {showPullButton ? (
              <PropertyCatalogPullButton propertyId={propertyId} propertyName={propertyName} />
            ) : null}
          </div>
          {collapsible && propertyExpanded ? <div style={{ marginTop: 10 }}>{catalogBody}</div> : null}
        </div>
      ) : null}

      {!propertyName || !collapsible ? catalogBody : null}

      {canMerge && history.length > 0 ? (
        <div style={{ ...propertySettingsCardStyle, marginTop: 12 }}>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              font: '600 10px/1 var(--font-mono)',
              letterSpacing: '.1em',
              textTransform: 'uppercase',
              color: 'var(--admin-muted)',
            }}
          >
            {showHistory ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            Merge history ({history.length})
          </button>
          {showHistory ? (
            <div style={{ marginTop: 10, overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', font: '400 11px/1.4 var(--font-sans)' }}>
                <thead>
                  <tr style={{ color: 'var(--admin-dim)', textAlign: 'left' }}>
                    <th style={{ padding: '4px 8px' }}>When</th>
                    <th style={{ padding: '4px 8px' }}>Action</th>
                    <th style={{ padding: '4px 8px' }}>Section</th>
                    <th style={{ padding: '4px 8px' }}>Items</th>
                    <th style={{ padding: '4px 8px' }}>By</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((row) => (
                    <tr key={row.id} style={{ borderTop: '1px solid var(--admin-border)' }}>
                      <td style={{ padding: '6px 8px', whiteSpace: 'nowrap' }}>{formatUSDateTime(row.created_at)}</td>
                      <td style={{ padding: '6px 8px' }}>{row.action}</td>
                      <td style={{ padding: '6px 8px' }}>{row.section_name}</td>
                      <td style={{ padding: '6px 8px' }}>{row.member_item_ids.length} items</td>
                      <td style={{ padding: '6px 8px' }}>{row.actor_display_name ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

type SectionPanelProps = {
  propertyId: number;
  bucket: SectionCatalogBucket;
  expanded: boolean;
  onToggle: () => void;
  search: string;
  mergeHiddenIds: Set<number>;
  groupByItemId: Map<number, CatalogMergeGroupRow>;
  groups: CatalogMergeGroupRow[];
  canMerge: boolean;
  selectedIds: number[];
  canonicalId: number;
  onToggleSelect: (itemId: number) => void;
  onCanonicalChange: (itemId: number) => void;
  onMerge: () => void;
  onUnmerge: (groupId: number) => void;
  merging: boolean;
  portalMaps?: ReturnType<typeof buildCatalogPortalConfigMaps>;
  sectionConfigs?: import('@/types/bookingMirror').PropertyCatalogSectionConfigRow[];
  onPatchSection?: (body: SectionConfigPatchPayload) => void;
  onBulkPatchItems?: (items: ItemConfigPatchPayload[]) => void;
  flat?: boolean;
};

const SectionPanel: React.FC<SectionPanelProps> = ({
  propertyId,
  bucket,
  expanded,
  onToggle,
  search,
  mergeHiddenIds,
  groupByItemId,
  groups,
  canMerge,
  selectedIds,
  canonicalId,
  onToggleSelect,
  onCanonicalChange,
  onMerge,
  onUnmerge,
  merging,
  portalMaps,
  sectionConfigs,
  onPatchSection,
  onBulkPatchItems,
  flat = false,
}) => {
  const rows = bucket.items.filter((item) => itemMatchesSearch(item, search));
  const sectionCfg =
    portalMaps && sectionConfigs
      ? sectionConfigForName(bucket.sectionName, portalMaps, sectionConfigs)
      : undefined;
  const sectionVisible = sectionCfg
    ? !sectionCfg.disabled && sectionCfg.show_internal
    : bucket.documentSections.length === 0
      ? true
      : bucket.documentSections.some((s) => isDocumentSectionVisibleInPortal(propertyId, s));

  const visibleCount = bucket.items.filter((item) =>
    isPropertyItemVisibleInPortal(propertyId, item, mergeHiddenIds, {
      audience: 'staff',
      portalMaps,
      sectionConfigs,
    }),
  ).length;

  const patchItemFlag = (itemId: number, patch: Partial<ItemConfigPatchPayload>) => {
    if (!onBulkPatchItems) return;
    onBulkPatchItems([{ property_item_id: itemId, ...patch }]);
  };

  const columns: Column<PropertyItemRow>[] = useMemo(
    () => [
      ...(canMerge
        ? [
            {
              key: 'merge_select',
              label: '',
              width: 36,
              render: (r: PropertyItemRow) => (
                <input
                  type="checkbox"
                  checked={selectedIds.includes(r.id)}
                  onChange={() => onToggleSelect(r.id)}
                  aria-label={`Select ${r.item_name ?? 'item'}`}
                />
              ),
            } as Column<PropertyItemRow>,
          ]
        : []),
      {
        key: 'show_external',
        label: 'Ext',
        width: 40,
        render: (r) => {
          const delphiInactive = r.is_active === false;
          const mergedHidden = mergeHiddenIds.has(r.id);
          const itemCfg = portalMaps?.itemById.get(r.id);
          const checked = itemCfg ? itemCfg.show_external && !itemCfg.disabled : !mergedHidden;
          return (
            <input
              type="checkbox"
              checked={checked && !delphiInactive && !mergedHidden}
              disabled={delphiInactive || mergedHidden || !onBulkPatchItems}
              title="Show External (customer portal)"
              onChange={(e) => patchItemFlag(r.id, { show_external: e.target.checked })}
            />
          );
        },
      },
      {
        key: 'show_internal',
        label: 'Int',
        width: 40,
        render: (r) => {
          const delphiInactive = r.is_active === false;
          const mergedHidden = mergeHiddenIds.has(r.id);
          const itemCfg = portalMaps?.itemById.get(r.id);
          const checked = itemCfg ? itemCfg.show_internal && !itemCfg.disabled : !mergedHidden;
          return (
            <input
              type="checkbox"
              checked={checked && !delphiInactive && !mergedHidden}
              disabled={delphiInactive || mergedHidden || !onBulkPatchItems}
              title="Show Internal (staff)"
              onChange={(e) => patchItemFlag(r.id, { show_internal: e.target.checked })}
            />
          );
        },
      },
      {
        key: 'item_name',
        label: 'Item',
        sortable: true,
        render: (r) => {
          const group = groupByItemId.get(r.id);
          const isCanonical = group?.canonical_item_id === r.id;
          return (
            <span style={{ fontWeight: 500 }}>
              {r.item_name ?? '—'}
              {group ? (
                <span
                  style={{
                    marginLeft: 6,
                    font: '600 8px/1 var(--font-mono)',
                    letterSpacing: '.06em',
                    textTransform: 'uppercase',
                    color: isCanonical ? 'var(--accent-blue)' : 'var(--admin-dim)',
                  }}
                >
                  {isCanonical ? 'Canonical' : 'Merged'}
                </span>
              ) : null}
            </span>
          );
        },
      },
      { key: 'item_type', label: 'Type', sortable: true },
      { key: 'item_category_name', label: 'Category', sortable: true },
      {
        key: 'unit_price',
        label: 'Price',
        sortable: true,
        sortValue: (r) => r.unit_price ?? 0,
        render: (r) => (r.unit_price != null ? r.unit_price.toFixed(2) : '—'),
      },
      {
        key: 'is_active',
        label: 'Delphi',
        sortable: true,
        render: (r) => (r.is_active === false ? 'Inactive' : r.is_active ? 'Active' : '—'),
      },
    ],
    [canMerge, selectedIds, mergeHiddenIds, propertyId, groupByItemId, onToggleSelect, portalMaps, onBulkPatchItems],
  );

  const headerBar = (
    <div style={staffPanelBarStyle('bottom')}>
      <span style={{ font: '600 11px/1 var(--font-sans)', color: 'var(--admin-text)', flex: 1, textTransform: 'uppercase' }}>
        {bucket.sectionName}
      </span>
      <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)', marginRight: 8 }}>
        {visibleCount}/{bucket.items.length} visible
      </span>
      {sectionCfg && onPatchSection ? (
        <>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, font: '400 10px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
            <input
              type="checkbox"
              checked={sectionCfg.show_external}
              onChange={(e) => onPatchSection({ show_external: e.target.checked })}
            />
            Ext
          </label>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, font: '400 10px/1 var(--font-sans)', color: 'var(--admin-muted)', marginLeft: 8 }}>
            <input
              type="checkbox"
              checked={sectionCfg.show_internal}
              onChange={(e) => onPatchSection({ show_internal: e.target.checked })}
            />
            Int
          </label>
        </>
      ) : bucket.documentSections.length > 0 ? (
        <label
          style={{ display: 'inline-flex', alignItems: 'center', gap: 4, font: '400 10px/1 var(--font-sans)', color: 'var(--admin-muted)' }}
        >
          <input
            type="checkbox"
            checked={sectionVisible}
            onChange={(e) => {
              if (onPatchSection) {
                onPatchSection({ disabled: !e.target.checked });
              } else {
                for (const sec of bucket.documentSections) {
                  setPropertyDocumentSectionDisabled(propertyId, sec.id, !e.target.checked);
                }
              }
            }}
          />
          Section
        </label>
      ) : null}
    </div>
  );

  const inner = (
        <div style={{ padding: 12, flex: 1, overflow: 'auto' }}>
          {canMerge && selectedIds.length >= 2 ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                marginBottom: 10,
                padding: '8px 10px',
                borderRadius: 6,
                background: 'rgba(74,158,255,.06)',
                border: '1px solid rgba(74,158,255,.25)',
              }}
            >
              <span style={{ font: '500 11px/1 var(--font-sans)', color: 'var(--admin-text)' }}>
                Merge {selectedIds.length} items →
              </span>
              <select
                value={canonicalId || selectedIds[0]}
                onChange={(e) => onCanonicalChange(Number(e.target.value))}
                style={{
                  font: '400 11px/1 var(--font-sans)',
                  padding: '4px 8px',
                  borderRadius: 6,
                  border: '1px solid var(--admin-border)',
                  background: 'var(--admin-surface)',
                }}
              >
                {selectedIds.map((id) => {
                  const item = bucket.items.find((i) => i.id === id);
                  return (
                    <option key={id} value={id}>
                      {item?.item_name ?? `Item #${id}`}
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                disabled={merging}
                onClick={onMerge}
                style={{
                  background: 'var(--accent-blue)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  font: '500 11px/1 var(--font-sans)',
                  padding: '5px 12px',
                  cursor: merging ? 'wait' : 'pointer',
                }}
              >
                Merge
              </button>
            </div>
          ) : null}

          {canMerge && groups.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {groups.map((group) => (
                <div
                  key={group.id}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: '1px solid var(--admin-border)',
                    background: 'var(--admin-bg)',
                    font: '400 10px/1 var(--font-sans)',
                    color: 'var(--admin-muted)',
                  }}
                >
                  Group · {group.member_item_ids.length} items
                  <button
                    type="button"
                    disabled={merging}
                    onClick={() => onUnmerge(group.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-blue)',
                      cursor: 'pointer',
                      font: '500 10px/1 var(--font-sans)',
                      padding: 0,
                    }}
                  >
                    Unmerge
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <AdminTable
            columns={columns}
            rows={rows}
            rowKey={(r) => String(r.id)}
            emptyMessage="No items in this section."
          />
        </div>
  );

  if (flat) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        {headerBar}
        {inner}
      </div>
    );
  }

  return (
    <div style={{ ...propertySettingsCardStyle, padding: 0, overflow: 'hidden', marginBottom: 10 }}>
      <button
        type="button"
        onClick={onToggle}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 14px',
          background: 'var(--admin-bg)',
          border: 'none',
          borderBottom: expanded ? '1px solid var(--admin-border)' : 'none',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        {expanded ? <ChevronDown size={14} color="var(--admin-muted)" /> : <ChevronRight size={14} color="var(--admin-muted)" />}
        <span style={{ font: '600 12px/1 var(--font-sans)', color: 'var(--admin-text)', flex: 1 }}>
          {bucket.sectionName}
        </span>
        <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>
          {visibleCount}/{bucket.items.length} visible
        </span>
      </button>
      {expanded ? inner : null}
    </div>
  );
};

export default PropertyCatalogPropertyPanel;
