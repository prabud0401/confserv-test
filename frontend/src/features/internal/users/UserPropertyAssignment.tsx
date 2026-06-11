import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { GripVertical, Building2, X } from 'lucide-react';
import type { PortalPropertyBrief } from '@/types';

type Props = {
  catalogue: PortalPropertyBrief[];
  assignedIds: number[];
  portfolioWide: boolean;
  disabled?: boolean;
  onChange: (ids: number[]) => void;
};

function DraggableChip({
  item,
  onRemove,
  disabled,
}: {
  item: PortalPropertyBrief;
  onRemove?: () => void;
  disabled?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `prop-${item.id}`,
    data: { item },
    disabled,
  });
  const style: React.CSSProperties = {
    transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined,
    opacity: isDragging ? 0.5 : 1,
  };
  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '6px 10px',
        borderRadius: 6,
        border: '1px solid var(--admin-border)',
        background: 'var(--admin-bg)',
        font: '500 11px/1 var(--font-sans)',
        color: 'var(--admin-text)',
        maxWidth: '100%',
      }}
    >
      {!disabled && (
        <button
          type="button"
          {...listeners}
          {...attributes}
          style={{ border: 'none', background: 'none', padding: 0, cursor: 'grab', display: 'flex' }}
        >
          <GripVertical size={12} color="var(--admin-dim)" />
        </button>
      )}
      <Building2 size={12} color="var(--accent-blue)" style={{ flexShrink: 0 }} />
      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
      {onRemove && !disabled && (
        <button type="button" onClick={onRemove} style={{ border: 'none', background: 'none', padding: 0, cursor: 'pointer' }}>
          <X size={12} color="var(--admin-dim)" />
        </button>
      )}
    </div>
  );
}

function DropZone({
  id,
  title,
  hint,
  children,
  empty,
}: {
  id: string;
  title: string;
  hint: string;
  children: React.ReactNode;
  empty: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        flex: 1,
        minHeight: 140,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 10,
        border: `1px dashed ${isOver ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
        background: isOver ? 'rgba(74,158,255,.06)' : 'var(--admin-surface)',
        transition: 'border-color .15s, background .15s',
      }}
    >
      <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--admin-border)' }}>
        <div style={{ font: '600 10px/1 var(--font-mono)', letterSpacing: '.08em', color: 'var(--admin-dim)', textTransform: 'uppercase' }}>
          {title}
        </div>
        <div style={{ font: '400 10px/1.3 var(--font-sans)', color: 'var(--admin-muted)', marginTop: 4 }}>{hint}</div>
      </div>
      <div style={{ padding: 10, display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1, alignContent: 'flex-start' }}>
        {empty ? (
          <span style={{ font: '400 11px/1 var(--font-sans)', color: 'var(--admin-dim)', padding: 8 }}>None</span>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

const UserPropertyAssignment: React.FC<Props> = ({
  catalogue,
  assignedIds,
  portfolioWide,
  disabled,
  onChange,
}) => {
  const [activeDrag, setActiveDrag] = useState<PortalPropertyBrief | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const assignedSet = useMemo(() => new Set(assignedIds), [assignedIds]);
  const assigned = useMemo(
    () => catalogue.filter((p) => assignedSet.has(p.id)),
    [catalogue, assignedSet],
  );
  const available = useMemo(
    () => catalogue.filter((p) => !assignedSet.has(p.id)),
    [catalogue, assignedSet],
  );

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDrag(null);
    const { active, over } = event;
    if (!over || disabled) return;
    const data = active.data.current as { item?: PortalPropertyBrief } | undefined;
    const item = data?.item;
    if (!item) return;

    if (over.id === 'drop-assigned' && !assignedSet.has(item.id)) {
      onChange([...assignedIds, item.id]);
    } else if (over.id === 'drop-available' && assignedSet.has(item.id)) {
      onChange(assignedIds.filter((id) => id !== item.id));
    }
  };

  if (portfolioWide) {
    return (
      <div
        style={{
          padding: 16,
          borderRadius: 10,
          border: '1px solid var(--admin-border)',
          background: 'rgba(74,158,255,.06)',
          font: '400 12px/1.4 var(--font-sans)',
          color: 'var(--admin-muted)',
        }}
      >
        Portfolio-wide access is enabled — this user can see all properties. Turn off portfolio-wide in Overview to assign specific properties.
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => {
        const data = e.active.data.current as { item?: PortalPropertyBrief } | undefined;
        if (data?.item) setActiveDrag(data.item);
      }}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveDrag(null)}
    >
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <DropZone
          id="drop-available"
          title="Available"
          hint="Drag properties into Assigned →"
          empty={available.length === 0}
        >
          {available.map((p) => (
            <DraggableChip key={p.id} item={p} disabled={disabled} />
          ))}
        </DropZone>
        <DropZone
          id="drop-assigned"
          title="Assigned"
          hint="← Drop here or click × to remove"
          empty={assigned.length === 0}
        >
          {assigned.map((p) => (
            <DraggableChip
              key={p.id}
              item={p}
              disabled={disabled}
              onRemove={() => onChange(assignedIds.filter((id) => id !== p.id))}
            />
          ))}
        </DropZone>
      </div>
      <DragOverlay>
        {activeDrag ? <DraggableChip item={activeDrag} /> : null}
      </DragOverlay>
    </DndContext>
  );
};

export default UserPropertyAssignment;
