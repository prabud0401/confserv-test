import React, { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { GripVertical, Home, X } from 'lucide-react';
import type { PortalPermission } from '@/types';
import { PORTAL_PERMISSION_CATALOG } from './portalPermissionCatalog';
import { staffPanelBarStyle, staffPanelFooterBarStyle, STAFF_NAV_PANEL_WIDTH } from '@/components/shell/staffPanelLayout';

type Props = {
  permissions: PortalPermission[];
  rolePermissionIds: number[];
  landingKey: string | null;
  loading?: boolean;
  saving?: boolean;
  showLanding?: boolean;
  onLandingChange: (key: string | null) => void;
  onSave: (permissionIds: number[]) => void;
};

const GRANTED = 'droppable-granted';
const AVAILABLE = 'droppable-available';

const noSelect: React.CSSProperties = {
  userSelect: 'none',
  WebkitUserSelect: 'none',
};

function routeForPermission(p: PortalPermission): string | undefined {
  return PORTAL_PERMISSION_CATALOG.find((c) => c.key === p.key)?.pageSlug;
}

function permIdFromDragId(id: string): number {
  return Number(String(id).replace('perm-', ''));
}

function isDroppableZone(id: string | number | undefined): id is typeof GRANTED | typeof AVAILABLE {
  return id === GRANTED || id === AVAILABLE;
}

const roleAccessCollision: CollisionDetection = (args) => {
  const hits = closestCenter(args);
  const zones = hits.filter((c) => isDroppableZone(c.id));
  if (zones.length > 0) return zones;
  return hits;
};

function PermissionChipPreview({
  perm,
  isLanding,
}: {
  perm: PortalPermission;
  isLanding?: boolean;
}) {
  return (
    <div
      style={{
        ...noSelect,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 8px',
        borderRadius: 6,
        border: `1px solid ${isLanding ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
        background: isLanding ? 'rgba(74,158,255,.14)' : 'var(--admin-surface)',
        boxShadow: '0 4px 12px rgba(0,0,0,.1)',
        font: '500 11px/1 var(--font-sans)',
        color: 'var(--admin-text)',
        cursor: 'grabbing',
      }}
    >
      <GripVertical size={10} color="var(--admin-dim)" />
      {perm.label}
      {isLanding && <Home size={10} color="var(--accent-blue)" />}
    </div>
  );
}

function DraggablePermissionChip({
  perm,
  granted,
  isLanding,
  onSetLanding,
  onRemove,
  onGrant,
}: {
  perm: PortalPermission;
  granted: boolean;
  isLanding?: boolean;
  onSetLanding?: () => void;
  onRemove?: () => void;
  onGrant?: () => void;
}) {
  const id = `perm-${perm.permission_id}`;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    data: { perm, zone: granted ? GRANTED : AVAILABLE },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      title={perm.key}
      style={{
        ...noSelect,
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        opacity: isDragging ? 0.35 : 1,
        touchAction: 'none',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 6px 4px 4px',
        borderRadius: 6,
        border: `1px solid ${isLanding ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
        background: isLanding ? 'rgba(74,158,255,.12)' : granted ? 'var(--admin-surface)' : 'var(--admin-bg)',
        cursor: isDragging ? 'grabbing' : 'grab',
        width: granted ? undefined : '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      <GripVertical size={10} color="var(--admin-dim)" style={{ flexShrink: 0 }} />
      <span
        style={{
          font: '500 11px/1.2 var(--font-sans)',
          color: 'var(--admin-text)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          flex: granted ? 1 : undefined,
          minWidth: 0,
          pointerEvents: 'none',
        }}
      >
        {perm.label}
      </span>
      {granted && onSetLanding && (
        <button
          type="button"
          title="Landing page"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onSetLanding();
          }}
          style={{
            padding: 2,
            border: 'none',
            borderRadius: 4,
            background: isLanding ? 'var(--accent-blue)' : 'transparent',
            color: isLanding ? '#fff' : 'var(--admin-dim)',
            cursor: 'pointer',
            flexShrink: 0,
            display: 'flex',
          }}
        >
          <Home size={10} />
        </button>
      )}
      {granted && onRemove && (
        <button
          type="button"
          title="Remove"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          style={iconBtn}
        >
          <X size={10} />
        </button>
      )}
      {!granted && onGrant && (
        <button
          type="button"
          title="Grant"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onGrant();
          }}
          style={{ ...iconBtn, color: 'var(--accent-blue)' }}
        >
          +
        </button>
      )}
    </div>
  );
}

function DropPanel({
  id,
  children,
  emptyLabel,
  isColumn,
}: {
  id: string;
  children: React.ReactNode;
  emptyLabel: string;
  isColumn?: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{
        ...noSelect,
        flex: 1,
        minHeight: 0,
        borderRadius: 8,
        border: `1px dashed ${isOver ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
        background: isOver ? 'rgba(74,158,255,.06)' : 'var(--admin-bg)',
        padding: 8,
        overflow: 'auto',
        display: 'flex',
        flexDirection: isColumn ? 'column' : 'row',
        flexWrap: isColumn ? 'nowrap' : 'wrap',
        gap: 6,
        alignItems: isColumn ? 'flex-start' : 'flex-start',
        alignContent: 'flex-start',
        transition: 'border-color 0.12s, background 0.12s',
      }}
    >
      {React.Children.count(children) === 0 ? (
        <span style={{ font: '400 10px/1.3 var(--font-sans)', color: 'var(--admin-dim)', padding: 4 }}>{emptyLabel}</span>
      ) : (
        children
      )}
    </div>
  );
}

const RoleAccessDiagram: React.FC<Props> = ({
  permissions,
  rolePermissionIds,
  landingKey,
  loading,
  saving,
  showLanding = true,
  onLandingChange,
  onSave,
}) => {
  const [grantedIds, setGrantedIds] = useState<Set<number>>(new Set());
  const [landing, setLanding] = useState<string | null>(landingKey);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useEffect(() => {
    const useReal = permissions.some((p) => p.permission_id > 0);
    if (!useReal) return;
    setGrantedIds(new Set(rolePermissionIds));
  }, [rolePermissionIds, permissions]);

  useEffect(() => {
    setLanding(landingKey);
  }, [landingKey]);

  const byId = useMemo(() => new Map(permissions.map((p) => [p.permission_id, p])), [permissions]);

  const granted = useMemo(
    () => permissions.filter((p) => grantedIds.has(p.permission_id)),
    [permissions, grantedIds],
  );
  const available = useMemo(
    () => permissions.filter((p) => !grantedIds.has(p.permission_id)),
    [permissions, grantedIds],
  );

  const activePerm = activeId
    ? permissions.find((p) => `perm-${p.permission_id}` === activeId)
    : null;

  const resolveDropZone = (overId: string | number | undefined): typeof GRANTED | typeof AVAILABLE | null => {
    if (isDroppableZone(overId)) return overId;
    if (overId != null && String(overId).startsWith('perm-')) {
      const pid = permIdFromDragId(String(overId));
      return grantedIds.has(pid) ? GRANTED : AVAILABLE;
    }
    return null;
  };

  const handleDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const activePid = permIdFromDragId(String(e.active.id));
    if (Number.isNaN(activePid)) return;
    const targetZone = resolveDropZone(e.over?.id);
    if (!targetZone) return;
    const wasGranted = grantedIds.has(activePid);
    if (targetZone === GRANTED && !wasGranted) {
      setGrantedIds((prev) => new Set([...prev, activePid]));
    } else if (targetZone === AVAILABLE && wasGranted) {
      setGrantedIds((prev) => {
        const n = new Set(prev);
        n.delete(activePid);
        return n;
      });
      const p = byId.get(activePid);
      if (p && landing === p.key) {
        setLanding(null);
        onLandingChange(null);
      }
    }
  };

  const moveToGranted = (pid: number) => setGrantedIds((prev) => new Set([...prev, pid]));

  const moveToAvailable = (pid: number) => {
    setGrantedIds((prev) => {
      const n = new Set(prev);
      n.delete(pid);
      return n;
    });
    const p = byId.get(pid);
    if (p && landing === p.key) {
      setLanding(null);
      onLandingChange(null);
    }
  };

  const dirtyPerms =
    grantedIds.size !== rolePermissionIds.length ||
    rolePermissionIds.some((id) => !grantedIds.has(id));
  const dirtyLanding = landing !== landingKey;

  if (loading) {
    return <p style={{ padding: 16, font: '400 11px/1 var(--font-sans)', color: 'var(--admin-muted)' }}>Loading…</p>;
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={roleAccessCollision}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div style={{ ...noSelect, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
        {showLanding ? (
          <div
            style={{
              ...staffPanelBarStyle(),
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ font: '500 10px/1 var(--font-mono)', color: 'var(--admin-dim)', letterSpacing: '.06em' }}>
              Landing
            </span>
            <select
              value={landing ?? ''}
              onChange={(e) => {
                const v = e.target.value || null;
                setLanding(v);
                onLandingChange(v);
              }}
              disabled={granted.length === 0}
              style={{
                flex: '1 1 160px',
                minWidth: 120,
                maxWidth: 280,
                border: '1px solid var(--admin-border)',
                background: 'var(--admin-bg)',
                color: 'var(--admin-text)',
                borderRadius: 6,
                padding: '5px 8px',
                font: '500 11px/1 var(--font-sans)',
              }}
            >
              <option value="">—</option>
              {granted
                .filter((p) => routeForPermission(p))
                .map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
            </select>
            <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)', marginLeft: 'auto' }}>
              {granted.length} granted · {available.length} available
            </span>
          </div>
        ) : (
          <div style={{ ...staffPanelBarStyle(), justifyContent: 'flex-end' }}>
            <span style={{ font: '400 10px/1 var(--font-mono)', color: 'var(--admin-dim)' }}>
              {granted.length} granted · {available.length} available
            </span>
          </div>
        )}

        {/* Two panels */}
        <div style={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
              padding: 10,
              gap: 6,
              borderRight: '1px solid var(--admin-border)',
            }}
          >
            <span style={{ font: '600 9px/1 var(--font-mono)', letterSpacing: '.1em', color: 'var(--admin-dim)' }}>
              GRANTED
            </span>
            <DropPanel id={GRANTED} emptyLabel="Drag screens here">
              {granted.map((p) => (
                <DraggablePermissionChip
                  key={p.permission_id}
                  perm={p}
                  granted
                  isLanding={showLanding && landing === p.key}
                  onSetLanding={
                    showLanding
                      ? () => {
                          setLanding(p.key);
                          onLandingChange(p.key);
                        }
                      : undefined
                  }
                  onRemove={() => moveToAvailable(p.permission_id)}
                />
              ))}
            </DropPanel>
          </div>

          <div
            style={{
              width: STAFF_NAV_PANEL_WIDTH,
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              padding: 10,
              gap: 6,
              borderLeft: '1px solid var(--admin-border)',
              background: 'var(--admin-surface)',
            }}
          >
            <span style={{ font: '600 9px/1 var(--font-mono)', letterSpacing: '.1em', color: 'var(--admin-dim)' }}>
              AVAILABLE
            </span>
            <DropPanel id={AVAILABLE} emptyLabel="None" isColumn>
              {available.map((p) => (
                <DraggablePermissionChip
                  key={p.permission_id}
                  perm={p}
                  granted={false}
                  onGrant={() => moveToGranted(p.permission_id)}
                />
              ))}
            </DropPanel>
          </div>
        </div>

        <div style={staffPanelFooterBarStyle()}>
          <button
            type="button"
            disabled={!dirtyPerms && !dirtyLanding}
            onClick={() => {
              setGrantedIds(new Set(rolePermissionIds));
              setLanding(landingKey);
            }}
            style={secondaryBtn}
          >
            Discard
          </button>
          <button
            type="button"
            disabled={(!dirtyPerms && !dirtyLanding) || saving}
            onClick={() => onSave([...grantedIds])}
            style={primaryBtn}
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      <DragOverlay dropAnimation={{ duration: 150, easing: 'ease-out' }}>
        {activePerm ? (
          <PermissionChipPreview perm={activePerm} isLanding={landing === activePerm.key} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

const iconBtn: React.CSSProperties = {
  padding: 2,
  border: 'none',
  borderRadius: 4,
  background: 'transparent',
  color: 'var(--admin-muted)',
  cursor: 'pointer',
  flexShrink: 0,
  font: '600 11px/1 var(--font-sans)',
  lineHeight: 1,
  display: 'flex',
  alignItems: 'center',
};

const secondaryBtn: React.CSSProperties = {
  font: '500 11px/1 var(--font-sans)',
  padding: '6px 12px',
  borderRadius: 6,
  border: '1px solid var(--admin-border)',
  background: 'var(--admin-bg)',
  color: 'var(--admin-text)',
  cursor: 'pointer',
};

const primaryBtn: React.CSSProperties = {
  ...secondaryBtn,
  background: 'var(--accent-blue)',
  color: '#fff',
  border: 'none',
};

export default RoleAccessDiagram;
