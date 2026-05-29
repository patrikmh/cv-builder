import { create } from 'zustand';
import {
  CVProjectState,
  CVComponent,
  CVTheme,
  CVFormData,
  CanvasConfig,
  ComponentGroup,
  ChatMessage,
  DEFAULT_THEME,
  DEFAULT_CANVAS,
  DEFAULT_FORM_DATA,
} from '../types/cv-state';

// ─── Undo/Redo History ───
interface HistoryEntry {
  components: Record<string, CVComponent>;
  componentOrder: string[];
  theme: CVTheme;
  timestamp: number;
}

const MAX_HISTORY = 50;

// ─── Store Actions ───
interface CVStoreActions {
  // Component CRUD
  addComponent: (component: CVComponent, index?: number, childrenMap?: Record<string, CVComponent>) => void;
  addChildComponent: (parentId: string, component: CVComponent, childrenMap?: Record<string, CVComponent>) => void;
  updateComponent: (id: string, updates: Partial<CVComponent>) => void;
  removeComponent: (id: string) => void;
  duplicateComponent: (id: string) => void;

  // Content updates (inline editing)
  updateContent: (id: string, content: Record<string, unknown>) => void;
  updateStyle: (id: string, style: Record<string, unknown>) => void;

  // Ordering (DnD)
  reorderComponents: (activeId: string, overId: string) => void;
  moveComponentToIndex: (id: string, newIndex: number) => void;
  getParentId: (id: string) => string | null;
  reorderChildren: (parentId: string | null, oldIndex: number, newIndex: number) => void;
  moveComponent: (id: string, toParentId: string | null, toIndex: number) => void;

  // Selection
  selectComponent: (id: string | null) => void;
  selectedId: string | null;

  // Groups
  addGroup: (group: ComponentGroup) => void;
  removeGroup: (id: string) => void;
  toggleGroupCollapse: (id: string) => void;

  // Theme
  setTheme: (theme: Partial<CVTheme>) => void;

  // Canvas
  setCanvasConfig: (config: Partial<CanvasConfig>) => void;
  setZoom: (scale: number) => void;

  // Form data
  setFormData: (data: Partial<CVFormData>) => void;

  // Bulk state (from agent)
  applyStateUpdate: (update: Partial<CVProjectState>) => void;

  // Chat
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;

  // Undo/Redo
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  pushHistory: () => void;

  // Canvas
  clearCanvas: () => void;
  previewMode: boolean;
  togglePreviewMode: () => void;

  // Project
  loadProject: (state: CVProjectState) => void;
  resetProject: () => void;
  exportState: () => CVProjectState;
}

// ─── Generate unique IDs ───
let idCounter = 0;
export function generateId(prefix = 'comp'): string {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}`;
}

// ─── Create initial state ───
function createInitialState(): CVProjectState {
  return {
    id: generateId('project'),
    name: 'Untitled CV',
    version: 1,
    canvas: { ...DEFAULT_CANVAS },
    theme: { ...DEFAULT_THEME },
    components: {},
    componentOrder: [],
    groups: {},
    pages: [{ pageNumber: 1, componentIds: [] }],
    formData: { ...DEFAULT_FORM_DATA },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

// ─── The Store ───
type CVStore = CVProjectState & CVStoreActions & {
  chatMessages: ChatMessage[];
  _history: HistoryEntry[];
  _historyIndex: number;
};

export const useCVStore = create<CVStore>((set, get) => {
  const initial = createInitialState();

  return {
    ...initial,
    chatMessages: [],
    _history: [],
    _historyIndex: -1,
    selectedId: null,

    // ── History helpers ──
    pushHistory: () => {
      const state = get();
      const entry: HistoryEntry = {
        components: JSON.parse(JSON.stringify(state.components)),
        componentOrder: [...state.componentOrder],
        theme: { ...state.theme },
        timestamp: Date.now(),
      };

      const newHistory = state._history.slice(0, state._historyIndex + 1);
      newHistory.push(entry);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();

      set({ _history: newHistory, _historyIndex: newHistory.length - 1 });
    },

    // ── Component CRUD ──
    addComponent: (component, index, childrenMap) => {
      const state = get();
      state.pushHistory();

      const newOrder = [...state.componentOrder];
      if (index !== undefined) {
        newOrder.splice(index, 0, component.id);
      } else {
        newOrder.push(component.id);
      }

      // Collect all components (parent + nested children) into the components dict
      const allComponents: Record<string, CVComponent> = { ...state.components, [component.id]: component };
      // Add provided children map first
      if (childrenMap) {
        for (const [cid, child] of Object.entries(childrenMap)) {
          allComponents[cid] = child;
        }
      }
      const collectChildren = (comp: CVComponent) => {
        for (const childId of comp.children || []) {
          const child = allComponents[childId] || state.components[childId];
          if (child) {
            allComponents[childId] = child;
            collectChildren(child);
          }
        }
      };
      collectChildren(component);

      set({
        components: allComponents,
        componentOrder: newOrder,
        updatedAt: new Date().toISOString(),
      });
    },

    addChildComponent: (parentId, component, childrenMap) => {
      const state = get();
      const parent = state.components[parentId];
      if (!parent) return;
      state.pushHistory();

      // Collect all components (parent + nested children) into the components dict
      const allComponents: Record<string, CVComponent> = { ...state.components, [component.id]: component };
      // Add provided children map first
      if (childrenMap) {
        for (const [cid, child] of Object.entries(childrenMap)) {
          allComponents[cid] = child;
        }
      }
      const collectChildren = (comp: CVComponent) => {
        for (const childId of comp.children || []) {
          const child = allComponents[childId] || state.components[childId];
          if (child) {
            allComponents[childId] = child;
            collectChildren(child);
          }
        }
      };
      collectChildren(component);

      // Add child ID to parent's children array
      const updatedParent = {
        ...parent,
        children: [...(parent.children || []), component.id],
      };
      allComponents[parentId] = updatedParent;

      set({
        components: allComponents,
        updatedAt: new Date().toISOString(),
      });
    },

    updateComponent: (id, updates) => {
      const state = get();
      if (!state.components[id]) return;
      state.pushHistory();

      set({
        components: {
          ...state.components,
          [id]: { ...state.components[id], ...updates },
        },
        updatedAt: new Date().toISOString(),
      });
    },

    removeComponent: (id) => {
      const state = get();
      if (!state.components[id]) return;
      state.pushHistory();

      // Recursively collect all child IDs to remove
      const idsToRemove = new Set<string>();
      const collectIds = (compId: string) => {
        idsToRemove.add(compId);
        const comp = state.components[compId];
        if (comp) {
          for (const childId of comp.children || []) {
            collectIds(childId);
          }
        }
      };
      collectIds(id);

      const rest: Record<string, CVComponent> = {};
      for (const [cid, comp] of Object.entries(state.components)) {
        if (!idsToRemove.has(cid)) {
          rest[cid] = comp;
        }
      }

      set({
        components: rest,
        componentOrder: state.componentOrder.filter((cid) => !idsToRemove.has(cid)),
        selectedId: state.selectedId === id || idsToRemove.has(state.selectedId || '') ? null : state.selectedId,
        updatedAt: new Date().toISOString(),
      });
    },

    duplicateComponent: (id) => {
      const state = get();
      const comp = state.components[id];
      if (!comp) return;
      state.pushHistory();

      const newId = generateId('comp');
      const newComp: CVComponent = {
        ...JSON.parse(JSON.stringify(comp)),
        id: newId,
      };

      const idx = state.componentOrder.indexOf(id);
      const newOrder = [...state.componentOrder];
      newOrder.splice(idx + 1, 0, newId);

      set({
        components: { ...state.components, [newId]: newComp },
        componentOrder: newOrder,
        updatedAt: new Date().toISOString(),
      });
    },

    // ── Content & Style ──
    updateContent: (id, content) => {
      const state = get();
      if (!state.components[id]) return;
      state.pushHistory();

      set({
        components: {
          ...state.components,
          [id]: {
            ...state.components[id],
            content: { ...state.components[id].content, ...content },
          },
        },
        updatedAt: new Date().toISOString(),
      });
    },

    updateStyle: (id, style) => {
      const state = get();
      if (!state.components[id]) return;
      state.pushHistory();

      set({
        components: {
          ...state.components,
          [id]: {
            ...state.components[id],
            style: { ...state.components[id].style, ...style },
          },
        },
        updatedAt: new Date().toISOString(),
      });
    },

    // ── Ordering ──
    reorderComponents: (activeId, overId) => {
      const state = get();
      if (activeId === overId) return;
      state.pushHistory();

      const newOrder = [...state.componentOrder];
      const oldIndex = newOrder.indexOf(activeId);
      const newIndex = newOrder.indexOf(overId);
      if (oldIndex === -1 || newIndex === -1) return;

      newOrder.splice(oldIndex, 1);
      newOrder.splice(newIndex, 0, activeId);

      set({ componentOrder: newOrder, updatedAt: new Date().toISOString() });
    },

    moveComponentToIndex: (id, newIndex) => {
      const state = get();
      state.pushHistory();

      const newOrder = [...state.componentOrder];
      const oldIndex = newOrder.indexOf(id);
      if (oldIndex === -1) return;

      newOrder.splice(oldIndex, 1);
      newOrder.splice(newIndex, 0, id);

      set({ componentOrder: newOrder, updatedAt: new Date().toISOString() });
    },

    getParentId: (id) => {
      const state = get();
      for (const [compId, comp] of Object.entries(state.components)) {
        if (comp.children?.includes(id)) return compId;
      }
      return null;
    },

    reorderChildren: (parentId, oldIndex, newIndex) => {
      const state = get();
      state.pushHistory();

      if (parentId) {
        const parent = state.components[parentId];
        if (!parent || !parent.children) return;
        const newChildren = [...parent.children];
        const [moved] = newChildren.splice(oldIndex, 1);
        newChildren.splice(newIndex, 0, moved);
        set({
          components: {
            ...state.components,
            [parentId]: { ...parent, children: newChildren },
          },
          updatedAt: new Date().toISOString(),
        });
      } else {
        const newOrder = [...state.componentOrder];
        const [moved] = newOrder.splice(oldIndex, 1);
        newOrder.splice(newIndex, 0, moved);
        set({ componentOrder: newOrder, updatedAt: new Date().toISOString() });
      }
    },

    moveComponent: (id, toParentId, toIndex) => {
      const state = get();
      state.pushHistory();

      const newComponents = { ...state.components };
      const newOrder = [...state.componentOrder];

      // Remove from old parent
      const oldParentId = Object.entries(newComponents).find(([_, c]) => c.children?.includes(id))?.[0] || null;
      if (oldParentId) {
        const oldParent = newComponents[oldParentId];
        newComponents[oldParentId] = {
          ...oldParent,
          children: oldParent.children.filter((c) => c !== id),
        };
      } else {
        const idx = newOrder.indexOf(id);
        if (idx !== -1) newOrder.splice(idx, 1);
      }

      // Add to new parent
      if (toParentId) {
        const parent = newComponents[toParentId];
        if (parent) {
          const children = [...(parent.children || [])];
          children.splice(toIndex, 0, id);
          newComponents[toParentId] = { ...parent, children };
        }
      } else {
        newOrder.splice(toIndex, 0, id);
      }

      set({ components: newComponents, componentOrder: newOrder, updatedAt: new Date().toISOString() });
    },

    // ── Selection ──
    selectComponent: (id) => set({ selectedId: id }),

    // ── Groups ──
    addGroup: (group) => {
      const state = get();
      set({
        groups: { ...state.groups, [group.id]: group },
        updatedAt: new Date().toISOString(),
      });
    },

    removeGroup: (id) => {
      const state = get();
      const { [id]: _, ...rest } = state.groups;
      set({ groups: rest, updatedAt: new Date().toISOString() });
    },

    toggleGroupCollapse: (id) => {
      const state = get();
      const group = state.groups[id];
      if (!group) return;
      set({
        groups: {
          ...state.groups,
          [id]: { ...group, collapsed: !group.collapsed },
        },
      });
    },

    // ── Theme ──
    setTheme: (themeUpdates) => {
      const state = get();
      state.pushHistory();
      set({
        theme: { ...state.theme, ...themeUpdates },
        updatedAt: new Date().toISOString(),
      });
    },

    // ── Canvas ──
    setCanvasConfig: (config) => {
      const state = get();
      set({
        canvas: { ...state.canvas, ...config },
        updatedAt: new Date().toISOString(),
      });
    },

    setZoom: (scale) => {
      const state = get();
      set({ canvas: { ...state.canvas, scale } });
    },

    // ── Form Data ──
    setFormData: (data) => {
      const state = get();
      state.pushHistory();
      set({
        formData: { ...state.formData, ...data },
        updatedAt: new Date().toISOString(),
      });
    },

    // ── Bulk State (from agent) ──
    applyStateUpdate: (update: Partial<CVProjectState>) => {
      const state = get();
      state.pushHistory();

      // Deep merge components: new ones added, existing ones updated, unmentioned kept
      const mergedComponents = { ...state.components };
      if (update.components) {
        for (const [id, comp] of Object.entries(update.components)) {
          if (mergedComponents[id]) {
            // Deep merge existing component
            mergedComponents[id] = {
              ...mergedComponents[id],
              ...comp,
              style: { ...mergedComponents[id].style, ...(comp.style || {}) },
              content: { ...mergedComponents[id].content, ...(comp.content || {}) },
            };
          } else {
            // New component
            mergedComponents[id] = comp as CVComponent;
          }
        }
      }

      // Deep merge theme
      const mergedTheme = update.theme
        ? { ...state.theme, ...update.theme }
        : state.theme;

      // Deep merge form data
      const mergedFormData = update.formData
        ? { ...state.formData, ...update.formData }
        : state.formData;

      set({
        components: mergedComponents,
        componentOrder: update.componentOrder ?? state.componentOrder,
        theme: mergedTheme,
        formData: mergedFormData,
        groups: update.groups ?? state.groups,
        pages: update.pages ?? state.pages,
        updatedAt: new Date().toISOString(),
      });
    },

    // ── Chat ──
    addChatMessage: (message) => {
      const state = get();
      set({ chatMessages: [...state.chatMessages, message] });
    },

    clearChat: () => set({ chatMessages: [] }),

    // ── Undo/Redo ──
    undo: () => {
      const state = get();
      if (state._historyIndex < 0) return;

      const entry = state._history[state._historyIndex];
      if (!entry) return;

      set({
        components: JSON.parse(JSON.stringify(entry.components)),
        componentOrder: [...entry.componentOrder],
        theme: { ...entry.theme },
        _historyIndex: state._historyIndex - 1,
        updatedAt: new Date().toISOString(),
      });
    },

    redo: () => {
      const state = get();
      if (state._historyIndex >= state._history.length - 1) return;

      const nextIndex = state._historyIndex + 1;
      const entry = state._history[nextIndex];
      if (!entry) return;

      set({
        components: JSON.parse(JSON.stringify(entry.components)),
        componentOrder: [...entry.componentOrder],
        theme: { ...entry.theme },
        _historyIndex: nextIndex,
        updatedAt: new Date().toISOString(),
      });
    },

    canUndo: () => get()._historyIndex >= 0,
    canRedo: () => get()._historyIndex < get()._history.length - 1,

    // ── Project ──
    loadProject: (projectState) => {
      set({
        ...projectState,
        chatMessages: [],
        _history: [],
        _historyIndex: -1,
        selectedId: null,
      });
    },

    clearCanvas: () => {
      const state = get();
      state.pushHistory();
      set({
        components: {},
        componentOrder: [],
        selectedId: null,
        updatedAt: new Date().toISOString(),
      });
    },

    previewMode: false,
    togglePreviewMode: () => {
      set((state) => ({ previewMode: !state.previewMode }));
    },

    resetProject: () => {
      const fresh = createInitialState();
      set({
        ...fresh,
        chatMessages: [],
        _history: [],
        _historyIndex: -1,
        selectedId: null,
      });
    },

    exportState: () => {
      const state = get();
      return {
        id: state.id,
        name: state.name,
        version: state.version,
        canvas: state.canvas,
        theme: state.theme,
        components: state.components,
        componentOrder: state.componentOrder,
        groups: state.groups,
        pages: state.pages,
        formData: state.formData,
        a2uiSurface: state.a2uiSurface,
        createdAt: state.createdAt,
        updatedAt: state.updatedAt,
      };
    },
  };
});
