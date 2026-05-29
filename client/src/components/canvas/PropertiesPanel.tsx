import React, { useState } from 'react';
import { useCVStore } from '../../store/cv-store';

// ─── Constants ───
const FONT_FAMILIES = [
  { label: 'Inter', value: 'Inter, system-ui, sans-serif' },
  { label: 'Georgia', value: 'Georgia, Cambria, serif' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica Neue, Arial, sans-serif' },
  { label: 'Times', value: 'Times New Roman, Times, serif' },
  { label: 'Courier', value: 'Courier New, Courier, monospace' },
  { label: 'Menlo', value: 'Menlo, Monaco, monospace' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Trebuchet', value: 'Trebuchet MS, sans-serif' },
  { label: 'Palatino', value: 'Palatino Linotype, Palatino, serif' },
  { label: 'Garamond', value: 'Garamond, EB Garamond, serif' },
  { label: 'Futura', value: 'Futura, Trebuchet MS, sans-serif' },
];

const COLORS = [
  '#000000', '#1e293b', '#334155', '#475569', '#64748b', '#94a3b8',
  '#ffffff', '#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8',
  '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#1d4ed8', '#1e40af',
  '#0ea5e9', '#06b6d4', '#14b8a6', '#059669', '#10b981', '#34d399',
  '#d97706', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#6ee7b7',
  '#dc2626', '#ef4444', '#f97316', '#ec4899', '#a855f7', '#8b5cf6',
  '#7c3aed', '#6366f1', '#4f46e5', '#db2777', '#be185d', '#9333ea',
];

const FONT_SIZES = [8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48, 56, 64];
const LINE_HEIGHTS = [1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.0, 2.5];
const LETTER_SPACING = [0, 0.5, 1, 1.5, 2, 3, 4, 5, 8, 10];
const BORDER_WIDTHS = [0, 1, 2, 3, 4, 5, 6, 8];
const BORDER_RADII = [0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 50, 9999];
const OPACITY_STEPS = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];

// ─── Collapsible section ───
const Section: React.FC<{
  title: string;
  icon: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, icon, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:bg-gray-50"
      >
        <span className="flex items-center gap-1.5">{icon} {title}</span>
        <svg className={`w-3 h-3 transition ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && <div className="px-3 pb-3 space-y-2.5">{children}</div>}
    </div>
  );
};

// ─── Color picker with custom input ───
const ColorPicker: React.FC<{
  label: string;
  value: string | undefined;
  onChange: (color: string) => void;
}> = ({ label, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(value || '');
  return (
    <div>
      <label className="block text-[10px] text-gray-400 mb-1">{label}</label>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setOpen(!open)}
          className="w-7 h-7 rounded-md border border-gray-200 flex-shrink-0 shadow-inner"
          style={{ backgroundColor: value || 'transparent' }}
        />
        <input
          type="text"
          value={custom || value || ''}
          onChange={(e) => { setCustom(e.target.value); if (/^#[0-9a-f]{3,8}$/i.test(e.target.value)) onChange(e.target.value); }}
          onBlur={() => { if (custom) onChange(custom); }}
          placeholder="#000000"
          className="flex-1 text-xs px-2 py-1 border border-gray-200 rounded bg-white font-mono"
        />
        {value && (
          <button onClick={() => { onChange(''); setCustom(''); }} className="text-[10px] text-gray-400 hover:text-red-500">✕</button>
        )}
      </div>
      {open && (
        <div className="absolute left-3 right-3 mt-1 p-2 bg-white rounded-lg shadow-xl border border-gray-200 z-50 grid grid-cols-6 gap-1">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => { onChange(c); setCustom(c); setOpen(false); }}
              className={`w-6 h-6 rounded border ${value === c ? 'ring-2 ring-blue-500' : 'border-gray-200'} hover:scale-110 transition`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Number stepper ───
const Stepper: React.FC<{
  label: string;
  value: number | undefined;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}> = ({ label, value, onChange, min = 0, max = 200, step = 1, unit = 'px' }) => (
  <div className="flex items-center gap-2">
    <label className="text-[10px] text-gray-400 w-16 flex-shrink-0">{label}</label>
    <div className="flex items-center flex-1">
      <button onClick={() => onChange(Math.max(min, (value || 0) - step))} className="px-1.5 py-0.5 text-xs bg-gray-100 rounded-l border border-gray-200 hover:bg-gray-200">−</button>
      <input
        type="number"
        value={value ?? ''}
        onChange={(e) => { const v = parseInt(e.target.value); if (!isNaN(v)) onChange(Math.min(max, Math.max(min, v))); }}
        className="w-12 text-center text-xs py-0.5 border-y border-gray-200 bg-white"
        min={min} max={max} step={step}
      />
      <button onClick={() => onChange(Math.min(max, (value || 0) + step))} className="px-1.5 py-0.5 text-xs bg-gray-100 rounded-r border border-gray-200 hover:bg-gray-200">+</button>
      <span className="text-[10px] text-gray-400 ml-1">{unit}</span>
    </div>
  </div>
);

// ─── Select ───
const Select: React.FC<{
  label: string;
  value: string | number | undefined;
  onChange: (v: string) => void;
  options: { label: string; value: string }[];
}> = ({ label, value, onChange, options }) => (
  <div className="flex items-center gap-2">
    <label className="text-[10px] text-gray-400 w-16 flex-shrink-0">{label}</label>
    <select
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className="flex-1 text-xs px-2 py-1 border border-gray-200 rounded bg-white"
    >
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

// ─── Toggle button group ───
const ToggleGroup: React.FC<{
  options: { label: string; value: string; icon?: string }[];
  value: string | undefined;
  onChange: (v: string) => void;
}> = ({ options, value, onChange }) => (
  <div className="flex rounded-md border border-gray-200 overflow-hidden">
    {options.map((o) => (
      <button
        key={o.value}
        onClick={() => onChange(o.value)}
        className={`flex-1 px-2 py-1.5 text-xs transition ${
          value === o.value ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
        }`}
      >
        {o.icon || o.label}
      </button>
    ))}
  </div>
);

// ─── Main Properties Panel ───
export const PropertiesPanel: React.FC<{ componentId: string }> = ({ componentId }) => {
  const { components, updateStyle, updateContent, removeComponent, duplicateComponent, moveComponentToIndex, componentOrder } = useCVStore();
  const component = components[componentId];
  if (!component) return null;

  const s = component.style as Record<string, unknown>;
  const set = (updates: Record<string, unknown>) => updateStyle(componentId, updates);

  const currentIdx = componentOrder.indexOf(componentId);

  return (
    <div className="text-gray-700" onClick={(e) => e.stopPropagation()}>
      {/* Header */}
      <div className="px-3 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-gray-600">{component.type}</span>
          <span className="text-[10px] font-mono text-gray-400">{componentId.slice(-8)}</span>
        </div>
        <div className="flex gap-1">
          <button onClick={() => { if (currentIdx > 0) moveComponentToIndex(componentId, currentIdx - 1); }} disabled={currentIdx <= 0} className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-200 disabled:opacity-30" title="Move up">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
          </button>
          <button onClick={() => { if (currentIdx < componentOrder.length - 1) moveComponentToIndex(componentId, currentIdx + 1); }} disabled={currentIdx >= componentOrder.length - 1} className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-200 disabled:opacity-30" title="Move down">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          <button onClick={() => duplicateComponent(componentId)} className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-200" title="Duplicate">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
          </button>
          <button onClick={() => removeComponent(componentId)} className="p-1 text-gray-400 hover:text-red-500 rounded hover:bg-red-50" title="Delete">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </div>

      {/* ── Typography ── */}
      <Section title="Typography" icon="🔤">
        <Select label="Font" value={s.fontFamily as string} onChange={(v) => set({ fontFamily: v })}
          options={FONT_FAMILIES} />
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[10px] text-gray-400 mb-1">Size</label>
            <div className="flex items-center">
              <select value={s.fontSize as number || 14} onChange={(e) => set({ fontSize: Number(e.target.value) })} className="flex-1 text-xs px-2 py-1 border border-gray-200 rounded bg-white">
                {FONT_SIZES.map(sz => <option key={sz} value={sz}>{sz}px</option>)}
              </select>
            </div>
          </div>
          <div className="flex-1">
            <label className="block text-[10px] text-gray-400 mb-1">Weight</label>
            <select value={(s.fontWeight as string) || 'normal'} onChange={(e) => set({ fontWeight: e.target.value })} className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white">
              <option value="100">Thin</option>
              <option value="200">Extra Light</option>
              <option value="300">Light</option>
              <option value="normal">Regular</option>
              <option value="500">Medium</option>
              <option value="600">Semi Bold</option>
              <option value="bold">Bold</option>
              <option value="800">Extra Bold</option>
              <option value="900">Black</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[10px] text-gray-400 mb-1">Style</label>
            <ToggleGroup value={(s.fontStyle as string) || 'normal'} onChange={(v) => set({ fontStyle: v })}
              options={[{ label: 'Normal', value: 'normal' }, { label: 'Italic', value: 'italic', icon: '𝐼' }]} />
          </div>
          <div className="flex-1">
            <label className="block text-[10px] text-gray-400 mb-1">Transform</label>
            <select value={(s.textTransform as string) || 'none'} onChange={(e) => set({ textTransform: e.target.value })} className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white">
              <option value="none">None</option>
              <option value="uppercase">UPPER</option>
              <option value="lowercase">lower</option>
              <option value="capitalize">Capitalize</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[10px] text-gray-400 mb-1">Line Height</label>
            <select value={s.lineHeight as number || 1.5} onChange={(e) => set({ lineHeight: Number(e.target.value) })} className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white">
              {LINE_HEIGHTS.map(lh => <option key={lh} value={lh}>{lh}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-[10px] text-gray-400 mb-1">Letter Space</label>
            <select value={s.letterSpacing as number || 0} onChange={(e) => set({ letterSpacing: Number(e.target.value) })} className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white">
              {LETTER_SPACING.map(ls => <option key={ls} value={ls}>{ls}px</option>)}
            </select>
          </div>
        </div>
        <ColorPicker label="Text Color" value={s.color as string} onChange={(v) => set({ color: v })} />
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Alignment</label>
          <ToggleGroup value={(s.textAlign as string) || 'left'} onChange={(v) => set({ textAlign: v })}
            options={[
              { label: 'Left', value: 'left', icon: '⬱' },
              { label: 'Center', value: 'center', icon: '☰' },
              { label: 'Right', value: 'right', icon: '⤃' },
              { label: 'Justify', value: 'justify', icon: '☰▬' },
            ]} />
        </div>
      </Section>

      {/* ── Background ── */}
      <Section title="Background" icon="🎨" defaultOpen={false}>
        <ColorPicker label="Background Color" value={s.backgroundColor as string} onChange={(v) => set({ backgroundColor: v })} />
        <Stepper label="Opacity" value={s.opacity as number} onChange={(v) => set({ opacity: v })} min={0} max={1} step={0.1} />
      </Section>

      {/* ── Spacing ── */}
      <Section title="Spacing" icon="↔️" defaultOpen={false}>
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Margin</label>
          <div className="grid grid-cols-2 gap-1.5">
            <Stepper label="Top" value={s.marginTop as number} onChange={(v) => set({ marginTop: v })} />
            <Stepper label="Bottom" value={s.marginBottom as number} onChange={(v) => set({ marginBottom: v })} />
            <Stepper label="Left" value={s.marginLeft as number} onChange={(v) => set({ marginLeft: v })} />
            <Stepper label="Right" value={s.marginRight as number} onChange={(v) => set({ marginRight: v })} />
          </div>
        </div>
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Padding</label>
          <div className="grid grid-cols-2 gap-1.5">
            <Stepper label="Top" value={s.paddingTop as number} onChange={(v) => set({ paddingTop: v })} />
            <Stepper label="Bottom" value={s.paddingBottom as number} onChange={(v) => set({ paddingBottom: v })} />
            <Stepper label="Left" value={s.paddingLeft as number} onChange={(v) => set({ paddingLeft: v })} />
            <Stepper label="Right" value={s.paddingRight as number} onChange={(v) => set({ paddingRight: v })} />
          </div>
        </div>
      </Section>

      {/* ── Border ── */}
      <Section title="Border" icon="▢" defaultOpen={false}>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[10px] text-gray-400 mb-1">Width</label>
            <select value={s.borderWidth as number || 0} onChange={(e) => set({ borderWidth: Number(e.target.value) })} className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white">
              {BORDER_WIDTHS.map(w => <option key={w} value={w}>{w}px</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-[10px] text-gray-400 mb-1">Style</label>
            <select value={(s.borderStyle as string) || 'solid'} onChange={(e) => set({ borderStyle: e.target.value })} className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white">
              <option value="none">None</option>
              <option value="solid">Solid</option>
              <option value="dashed">Dashed</option>
              <option value="dotted">Dotted</option>
              <option value="double">Double</option>
            </select>
          </div>
        </div>
        <ColorPicker label="Border Color" value={s.borderColor as string} onChange={(v) => set({ borderColor: v })} />
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Radius</label>
          <select value={s.borderRadius as number || 0} onChange={(e) => set({ borderRadius: Number(e.target.value) })} className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white">
            {BORDER_RADII.map(r => <option key={r} value={r}>{r === 9999 ? 'Full' : `${r}px`}</option>)}
          </select>
        </div>
      </Section>

      {/* ── Layout ── */}
      <Section title="Layout" icon="📐" defaultOpen={false}>
        <Stepper label="Width" value={typeof s.width === 'number' ? s.width : undefined} onChange={(v) => set({ width: v })} max={800} />
        <Stepper label="Height" value={typeof s.height === 'number' ? s.height : undefined} onChange={(v) => set({ height: v })} max={1200} />
        <Stepper label="Opacity" value={s.opacity as number} onChange={(v) => set({ opacity: v })} min={0} max={1} step={0.1} />
      </Section>

      {/* ── Container Layout (row / columns) ── */}
      {(component.type === 'row' || component.type === 'columns' || component.type === 'column') && (
        <Section title="Container Layout" icon="▦" defaultOpen={true}>
          {component.type === 'row' && (
            <>
              <Stepper label="Gap" value={(component.content as import('../../types/cv-state').RowContent).gap || 16} onChange={(v) => updateContent(componentId, { gap: v })} max={64} />
              <Select label="Align" value={(component.content as import('../../types/cv-state').RowContent).alignItems || 'stretch'} onChange={(v) => updateContent(componentId, { alignItems: v })}
                options={[
                  { label: 'Stretch', value: 'stretch' },
                  { label: 'Center', value: 'center' },
                  { label: 'Start', value: 'flex-start' },
                  { label: 'End', value: 'flex-end' },
                ]} />
              <Select label="Justify" value={(component.content as import('../../types/cv-state').RowContent).justifyContent || 'flex-start'} onChange={(v) => updateContent(componentId, { justifyContent: v })}
                options={[
                  { label: 'Start', value: 'flex-start' },
                  { label: 'Center', value: 'center' },
                  { label: 'End', value: 'flex-end' },
                  { label: 'Space Between', value: 'space-between' },
                ]} />
            </>
          )}
          {component.type === 'columns' && (
            <>
              <Stepper label="Gap" value={(component.content as import('../../types/cv-state').ColumnsContent).gap || 24} onChange={(v) => updateContent(componentId, { gap: v })} max={64} />
              <Select label="Count" value={String((component.content as import('../../types/cv-state').ColumnsContent).count || 2)} onChange={(v) => updateContent(componentId, { count: Number(v) })}
                options={[
                  { label: '2 Columns', value: '2' },
                  { label: '3 Columns', value: '3' },
                ]} />
            </>
          )}
          {component.type === 'column' && (
            <div className="text-xs text-gray-500 text-center py-2">
              Vertical flex container. Children stack top to bottom.
            </div>
          )}
        </Section>
      )}

      {/* ── Children (container only) ── */}
      {(component.type === 'row' || component.type === 'columns' || component.type === 'column') && (
        <Section title="Children" icon="👶" defaultOpen={true}>
          {component.children && component.children.length > 0 ? (
            <div className="space-y-1.5">
              {component.children.map((childId) => {
                const child = components[childId];
                if (!child) return null;
                const typeLabels: Record<string, string> = {
                  header: 'Header', section: 'Section', text: 'Text', 'experience-item': 'Experience',
                  'education-item': 'Education', 'skill-list': 'Skills', 'project-item': 'Project',
                  'certification-item': 'Certification', 'language-item': 'Language',
                  'reference-item': 'Reference', divider: 'Divider', image: 'Image',
                  columns: 'Columns', row: 'Row', column: 'Column', spacer: 'Spacer',
                };
                return (
                  <div key={childId} className="flex items-center justify-between px-2 py-1.5 bg-gray-50 rounded text-xs">
                    <span className="text-gray-700 truncate">{typeLabels[child.type] || child.type} <span className="text-gray-400">({childId.slice(0, 8)})</span></span>
                    <button
                      onClick={() => useCVStore.getState().removeComponent(childId)}
                      className="text-red-400 hover:text-red-600 ml-2"
                      title="Remove child"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-xs text-gray-400 text-center py-2">
              No children yet. Select this container and add components from the library.
            </div>
          )}
        </Section>
      )}

      {/* ── Visibility ── */}
      <Section title="Options" icon="⚙️" defaultOpen={false}>
        <div className="flex gap-2">
          <button
            onClick={() => {
              const comp = components[componentId];
              updateStyle(componentId, { visible: comp.visible === false ? true : true });
              // Toggle via updateComponent since visible isn't a style prop
              useCVStore.getState().updateComponent(componentId, { visible: !(useCVStore.getState().components[componentId]?.visible === false) });
            }}
            className={`flex-1 text-xs px-2 py-1.5 rounded border ${
              component.visible === false ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 border-gray-200'
            }`}
          >
            {component.visible === false ? '👁️ Hidden' : '👁️ Visible'}
          </button>
          <button
            onClick={() => useCVStore.getState().updateComponent(componentId, { locked: !component.locked })}
            className={`flex-1 text-xs px-2 py-1.5 rounded border ${
              component.locked ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-white text-gray-700 border-gray-200'
            }`}
          >
            {component.locked ? '🔒 Locked' : '🔓 Unlocked'}
          </button>
        </div>
      </Section>
    </div>
  );
};
