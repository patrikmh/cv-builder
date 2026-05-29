import React, { useCallback, useRef, useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS, arrayMove } from '@dnd-kit/utilities';
import { useCVStore } from '../../store/cv-store';
import { CVComponent } from '../../types/cv-state';
import { CanvasComponentRenderer } from './CanvasComponent';
import { StyleToolbar } from './StyleToolbar';
import { ComponentBadge, ComponentContextMenu } from './ComponentContextMenu';

// ─── Sortable wrapper for each component ───
const SortableCanvasItem: React.FC<{
  component: CVComponent;
  index: number;
  onContextMenu: (e: React.MouseEvent, comp: CVComponent) => void;
}> = ({ component, index, onContextMenu }) => {
  const { selectedId, selectComponent, previewMode } = useCVStore();
  const isSelected = selectedId === component.id;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: component.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`canvas-component ${!previewMode && isSelected ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
      onClick={(e) => {
        if (previewMode) return;
        e.stopPropagation();
        selectComponent(component.id);
      }}
      onContextMenu={(e) => {
        if (previewMode) return;
        e.preventDefault();
        e.stopPropagation();
        onContextMenu(e, component);
      }}
    >
      {/* Reference Badge — hidden in preview mode */}
      {!previewMode && (
        <div className="absolute -top-0.5 -left-0.5 pointer-events-none opacity-60 hover:opacity-100 transition-opacity">
          <ComponentBadge component={component} index={index} />
        </div>
      )}

      {/* Drag Handle — hidden in preview mode */}
      {!previewMode && (
        <div className="drag-handle" {...attributes} {...listeners}>
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <circle cx="9" cy="6" r="1.5" />
            <circle cx="15" cy="6" r="1.5" />
            <circle cx="9" cy="12" r="1.5" />
            <circle cx="15" cy="12" r="1.5" />
            <circle cx="9" cy="18" r="1.5" />
            <circle cx="15" cy="18" r="1.5" />
          </svg>
        </div>
      )}

      <CanvasComponentRenderer component={component} />

      {!previewMode && isSelected && <StyleToolbar componentId={component.id} />}
    </div>
  );
};

// ─── Context Menu State ───
interface ContextMenuState {
  x: number;
  y: number;
  component: CVComponent;
}

// ─── Main Canvas ───
export const Canvas: React.FC = () => {
  const { componentOrder, components, reorderComponents, selectComponent, theme, canvas, getParentId, reorderChildren, moveComponent } =
    useCVStore();

  // Build set of all child IDs so they don't get rendered in the flat list
  const childIds = React.useMemo(() => {
    const ids = new Set<string>();
    const collect = (comp: CVComponent) => {
      for (const cid of comp.children || []) {
        ids.add(cid);
        const child = components[cid];
        if (child) collect(child);
      }
    };
    for (const id of componentOrder) {
      const comp = components[id];
      if (comp) collect(comp);
    }
    return ids;
  }, [componentOrder, components]);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const activeId = active.id as string;
      const overId = over.id as string;
      const activeParent = getParentId(activeId);
      const overParent = getParentId(overId);
      const overComp = components[overId];
      const isContainer = overComp?.type === 'columns' || overComp?.type === 'row' || overComp?.type === 'column';

      // Determine target parent and index
      let targetParent: string | null;
      let targetIndex: number;

      if (isContainer) {
        // Dropped directly on a container — add to its children at the end
        targetParent = overId;
        targetIndex = overComp.children?.length || 0;
      } else {
        // Dropped on a non-container — add to its parent at the over item's position
        targetParent = overParent;
        if (targetParent) {
          targetIndex = components[targetParent].children.indexOf(overId);
        } else {
          targetIndex = componentOrder.indexOf(overId);
        }
      }

      if (activeParent === targetParent) {
        // Same parent — reorder
        const items = targetParent ? components[targetParent].children : componentOrder;
        const oldIndex = items.indexOf(activeId);
        const newIndex = targetIndex;
        if (oldIndex !== -1 && oldIndex !== newIndex) {
          reorderChildren(targetParent, oldIndex, newIndex);
        }
      } else {
        // Different parent — move
        moveComponent(activeId, targetParent, targetIndex);
      }
    },
    [components, componentOrder, getParentId, reorderChildren, moveComponent]
  );

  const handleCanvasClick = useCallback(() => {
    selectComponent(null);
    setContextMenu(null);
  }, [selectComponent]);

  const handleContextMenu = useCallback((e: React.MouseEvent, component: CVComponent) => {
    // Clamp menu position to viewport
    const x = Math.min(e.clientX, window.innerWidth - 240);
    const y = Math.min(e.clientY, window.innerHeight - 400);
    setContextMenu({ x, y, component });
  }, []);

  // Page dimensions in mm → px (1mm ≈ 3.7795px)
  const mmToPx = 3.7795;
  const pageWidth = canvas.pageSize === 'A4' ? 210 * mmToPx : canvas.pageSize === 'Letter' ? 215.9 * mmToPx : 215.9 * mmToPx;
  const pageHeight = canvas.pageSize === 'A4' ? 297 * mmToPx : canvas.pageSize === 'Letter' ? 279.4 * mmToPx : 355.6 * mmToPx;

  return (
    <div className="flex justify-center" onClick={handleCanvasClick}>
      <div
        ref={canvasRef}
        id="cv-canvas"
        className="canvas-page relative"
        style={{
          width: `${pageWidth}px`,
          minHeight: `${pageHeight}px`,
          padding: `${theme.margins.top * mmToPx}px ${theme.margins.right * mmToPx}px ${theme.margins.bottom * mmToPx}px ${theme.margins.left * mmToPx}px`,
          fontFamily: theme.fontFamily,
          fontSize: theme.fontSize,
          lineHeight: theme.lineHeight,
          color: theme.bodyColor,
          transform: `scale(${canvas.scale})`,
          transformOrigin: 'top center',
          backgroundColor: theme.backgroundColor || '#ffffff',
          backgroundImage: theme.backgroundImage ? `url(${theme.backgroundImage})` : theme.backgroundGradient || undefined,
          backgroundSize: 'cover',
        }}
      >
        {componentOrder.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <p className="text-lg font-medium">Empty Canvas</p>
            <p className="text-sm mt-1">Add components from the library or fill in the form</p>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={componentOrder} strategy={verticalListSortingStrategy}>
              {componentOrder.map((id, index) => {
                const comp = components[id];
                if (!comp || comp.visible === false || childIds.has(id)) return null;
                return (
                  <SortableCanvasItem
                    key={id}
                    component={comp}
                    index={index}
                    onContextMenu={handleContextMenu}
                  />
                );
              })}
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Context Menu (rendered at portal level) */}
      {contextMenu && (
        <ComponentContextMenu
          menu={contextMenu}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
};
