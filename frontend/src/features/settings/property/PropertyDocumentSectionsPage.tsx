import React, { useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AdminTable } from '@/components/internal/ui';
import type { Column } from '@/components/internal/ui';
import { useListDocumentSectionsForPropertyQuery } from '@/services/bookingEventsApi';
import type { DocumentSectionRow } from '@/types/bookingMirror';
import {
  countDisabledDocumentSections,
  isDocumentSectionVisibleInPortal,
} from '@/lib/propertyCatalogVisibility';
import { setPropertyDocumentSectionDisabled } from '@/lib/propertyCatalogOverrides';
import { usePropertySettingsToolbar } from '@/contexts/PropertySettingsToolbarContext';
import type { PropertySettingsOutletContext } from './propertySettingsContext';
import { useMultiPropertyEndpointQuery } from './useMultiPropertyEndpointQuery';
import { propertySettingsCardStyle } from './propertySettingsStyles';

const PropertyDocumentSectionsPage: React.FC = () => {
  const { scope } = useOutletContext<PropertySettingsOutletContext>();
  const { search, setStatsLabel } = usePropertySettingsToolbar();
  const singleId = scope.isSingleProperty && scope.singleProperty ? scope.singleProperty.id : 0;
  const useSingle = scope.isSingleProperty && singleId > 0;
  const showPropertyColumn = !scope.isSingleProperty;

  const { data: sectionsSingle = [], isLoading: singleLoading } = useListDocumentSectionsForPropertyQuery(
    singleId,
    { skip: !useSingle },
  );
  const { rows: sectionsMulti, isLoading: multiLoading } = useMultiPropertyEndpointQuery<DocumentSectionRow>(
    'listDocumentSectionsForProperty',
    useSingle ? [] : scope.propertyIds,
  );

  const sections = useSingle ? sectionsSingle : sectionsMulti;
  const isLoading = useSingle ? singleLoading : multiLoading;

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sections.filter((section) => {
      if (!q) return true;
      const propertyName = scope.propertyNameById.get(section.mirror_property_id) ?? '';
      return [section.section_name, section.template_name, propertyName]
        .some((v) => (v ?? '').toLowerCase().includes(q));
    });
  }, [sections, search, scope.propertyNameById]);

  const { visibleCount, disabledCount } = useMemo(() => {
    let visible = 0;
    let disabled = 0;
    for (const section of sections) {
      if (isDocumentSectionVisibleInPortal(section.mirror_property_id, section)) visible += 1;
      if (countDisabledDocumentSections(section.mirror_property_id, [section]) > 0) disabled += 1;
    }
    return { visibleCount: visible, disabledCount: disabled };
  }, [sections]);

  useEffect(() => {
    const suffix = scope.properties.length > 1 ? ` · ${scope.properties.length} properties` : '';
    setStatsLabel(`${visibleCount} visible · ${disabledCount} hidden${suffix}`);
  }, [visibleCount, disabledCount, scope.properties.length, setStatsLabel]);

  const columns: Column<DocumentSectionRow>[] = useMemo(
    () => [
      {
        key: 'show_in_picker',
        label: 'Show',
        width: 72,
        render: (r) => (
          <input
            type="checkbox"
            checked={isDocumentSectionVisibleInPortal(r.mirror_property_id, r)}
            title="Show in Add line item section dropdown"
            onChange={(e) =>
              setPropertyDocumentSectionDisabled(r.mirror_property_id, r.id, !e.target.checked)
            }
          />
        ),
      },
      ...(showPropertyColumn
        ? [
            {
              key: 'property_name',
              label: 'Property',
              sortable: true,
              sortValue: (r: DocumentSectionRow) => scope.propertyNameById.get(r.mirror_property_id) ?? '',
              render: (r: DocumentSectionRow) => (
                <span style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>
                  {scope.propertyNameById.get(r.mirror_property_id) ?? '—'}
                </span>
              ),
            } as Column<DocumentSectionRow>,
          ]
        : []),
      {
        key: 'section_name',
        label: 'Section',
        sortable: true,
        render: (r) => <span style={{ fontWeight: 500 }}>{r.section_name ?? '—'}</span>,
      },
      { key: 'template_name', label: 'Template', sortable: true },
      {
        key: 'flags',
        label: 'Flags',
        render: (r) => {
          const flags: string[] = [];
          if (r.is_guestroom_section) flags.push('Guestroom');
          if (r.is_packages_section) flags.push('Packages');
          return flags.length ? flags.join(', ') : '—';
        },
      },
    ],
    [showPropertyColumn, scope.propertyNameById],
  );

  return (
    <div style={propertySettingsCardStyle}>
      <AdminTable
        columns={columns}
        rows={rows}
        rowKey={(r) => `${r.mirror_property_id}-${r.id}`}
        loading={isLoading}
        emptyMessage="No document sections. Pull templates from Delphi sync first."
      />
    </div>
  );
};

export default PropertyDocumentSectionsPage;
