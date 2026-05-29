import React, { useState } from 'react';
import { useCVStore } from '../../store/cv-store';
import { CVTheme } from '../../types/cv-state';

// ─── Theme Presets ───
const THEME_PRESETS: { name: string; theme: Partial<CVTheme> }[] = [
  {
    name: 'Professional Blue',
    theme: {
      primaryColor: '#2563eb',
      secondaryColor: '#64748b',
      headingColor: '#1e293b',
      bodyColor: '#475569',
      accentColor: '#0ea5e9',
      fontFamily: 'Inter, system-ui, sans-serif',
      headingFont: 'Inter, system-ui, sans-serif',
      backgroundColor: '#ffffff',
      headerBackgroundColor: undefined,
      headerTextColor: undefined,
      sidebarColor: undefined,
      sectionDividerColor: '#2563eb',
      borderColor: '#e2e8f0',
      linkColor: '#2563eb',
    },
  },
  {
    name: 'Dark Mode',
    theme: {
      primaryColor: '#60a5fa',
      secondaryColor: '#94a3b8',
      headingColor: '#f1f5f9',
      bodyColor: '#cbd5e1',
      accentColor: '#38bdf8',
      fontFamily: 'Inter, system-ui, sans-serif',
      headingFont: 'Inter, system-ui, sans-serif',
      backgroundColor: '#0f172a',
      headerBackgroundColor: '#1e293b',
      headerTextColor: '#f1f5f9',
      sidebarColor: '#1e293b',
      sectionDividerColor: '#60a5fa',
      borderColor: '#334155',
      linkColor: '#60a5fa',
    },
  },
  {
    name: 'Minimal',
    theme: {
      primaryColor: '#000000',
      secondaryColor: '#6b7280',
      headingColor: '#111827',
      bodyColor: '#374151',
      accentColor: '#000000',
      fontFamily: 'Inter, system-ui, sans-serif',
      headingFont: 'Inter, system-ui, sans-serif',
      backgroundColor: '#ffffff',
      headerBackgroundColor: undefined,
      headerTextColor: undefined,
      sidebarColor: undefined,
      sectionDividerColor: '#000000',
      borderColor: '#d1d5db',
      linkColor: '#000000',
    },
  },
  {
    name: 'Warm Accent',
    theme: {
      primaryColor: '#d97706',
      secondaryColor: '#78716c',
      headingColor: '#292524',
      bodyColor: '#57534e',
      accentColor: '#f59e0b',
      fontFamily: 'Inter, system-ui, sans-serif',
      headingFont: 'Georgia, Cambria, serif',
      backgroundColor: '#fafaf9',
      headerBackgroundColor: '#d97706',
      headerTextColor: '#ffffff',
      sidebarColor: '#f5f5f4',
      sectionDividerColor: '#d97706',
      borderColor: '#e7e5e4',
      linkColor: '#d97706',
    },
  },
  {
    name: 'Tech Green',
    theme: {
      primaryColor: '#10b981',
      secondaryColor: '#64748b',
      headingColor: '#064e3b',
      bodyColor: '#374151',
      accentColor: '#34d399',
      fontFamily: 'Inter, system-ui, sans-serif',
      headingFont: 'Inter, system-ui, sans-serif',
      backgroundColor: '#ffffff',
      headerBackgroundColor: '#065f46',
      headerTextColor: '#ffffff',
      sidebarColor: '#ecfdf5',
      sectionDividerColor: '#10b981',
      borderColor: '#d1fae5',
      linkColor: '#10b981',
    },
  },
  {
    name: 'Academic',
    theme: {
      primaryColor: '#1e3a5f',
      secondaryColor: '#5a6b7c',
      headingColor: '#0f172a',
      bodyColor: '#334155',
      accentColor: '#1e3a5f',
      fontFamily: 'Georgia, Cambria, serif',
      headingFont: 'Georgia, Cambria, serif',
      backgroundColor: '#ffffff',
      headerBackgroundColor: undefined,
      headerTextColor: undefined,
      sidebarColor: '#f8fafc',
      sectionDividerColor: '#1e3a5f',
      borderColor: '#e2e8f0',
      linkColor: '#1e3a5f',
    },
  },
];

// ─── Color presets ───
const COLOR_PRESETS = [
  '#000000', '#1e293b', '#334155', '#475569', '#64748b', '#94a3b8',
  '#ffffff', '#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8',
  '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#1d4ed8', '#1e40af',
  '#0ea5e9', '#06b6d4', '#14b8a6', '#059669', '#10b981', '#34d399',
  '#d97706', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#6ee7b7',
  '#dc2626', '#ef4444', '#f97316', '#ec4899', '#a855f7', '#8b5cf6',
  '#7c3aed', '#6366f1', '#4f46e5', '#db2777', '#be185d', '#9333ea',
  '#065f46', '#047857', '#0f766e', '#115e59', '#14532d', '#166534',
  '#991b1b', '#b91c1c', '#c2410c', '#9a3412', '#7c2d12', '#431407',
];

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
  { label: 'Roboto', value: 'Roboto, sans-serif' },
  { label: 'Open Sans', value: 'Open Sans, sans-serif' },
  { label: 'Lato', value: 'Lato, sans-serif' },
  { label: 'Playfair', value: 'Playfair Display, Georgia, serif' },
  { label: 'Merriweather', value: 'Merriweather, Georgia, serif' },
  { label: 'Crimson', value: 'Crimson Text, Georgia, serif' },
];

// ─── Color picker with presets + custom input ───
const ThemeColorPicker: React.FC<{
  label: string;
  value: string | undefined;
  onChange: (color: string) => void;
}> = ({ label, value, onChange }) => {
  const [custom, setCustom] = useState(value || '');
  const [showPicker, setShowPicker] = React.useState(false);

  return (
    <div className="relative">
      <label className="block text-[10px] text-gray-400 mb-1">{label}</label>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setShowPicker(!showPicker)}
          className="w-7 h-7 rounded-md border border-gray-200 flex-shrink-0 shadow-inner"
          style={{ backgroundColor: value || 'transparent' }}
        />
        <input
          type="text"
          value={custom || value || ''}
          onChange={(e) => {
            setCustom(e.target.value);
            if (/^#[0-9a-f]{3,8}$/i.test(e.target.value)) onChange(e.target.value);
          }}
          onBlur={() => { if (custom) onChange(custom); }}
          placeholder="#000000"
          className="flex-1 text-xs px-2 py-1 border border-gray-200 rounded bg-white font-mono"
        />
        {value && (
          <button
            onClick={() => { onChange(''); setCustom(''); }}
            className="text-[10px] text-gray-400 hover:text-red-500"
          >
            ✕
          </button>
        )}
      </div>
      {showPicker && (
        <div className="absolute left-0 right-0 mt-1 p-2 bg-white rounded-lg shadow-xl border border-gray-200 z-50 grid grid-cols-6 gap-1">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c}
              onClick={() => { onChange(c); setCustom(c); setShowPicker(false); }}
              className={`w-6 h-6 rounded border ${value === c ? 'ring-2 ring-blue-500' : 'border-gray-200'} hover:scale-110 transition`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Section ───
const Section: React.FC<{ title: string; icon: string; children: React.ReactNode }> = ({ title, icon, children }) => {
  const [open, setOpen] = React.useState(true);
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

// ─── Main Theme Editor ───
export const ThemeEditor: React.FC = () => {
  const { theme, setTheme } = useCVStore();

  return (
    <div className="text-gray-700" onClick={(e) => e.stopPropagation()}>
      {/* Header */}
      <div className="px-3 py-2 bg-gray-50 border-b border-gray-200">
        <div className="text-xs font-bold text-gray-600">Global Theme</div>
        <div className="text-[10px] text-gray-400">{theme.name || 'Custom'}</div>
      </div>

      {/* ── Presets ── */}
      <div className="px-3 py-2 border-b border-gray-100">
        <div className="text-[10px] text-gray-400 mb-1.5">Presets</div>
        <div className="flex flex-wrap gap-1.5">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.name}
              onClick={() => setTheme({ ...preset.theme, name: preset.name })}
              className="text-[10px] px-2 py-1 rounded border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition"
              title={preset.name}
            >
              <span
                className="inline-block w-2 h-2 rounded-full mr-1 align-middle"
                style={{ backgroundColor: preset.theme.primaryColor || '#2563eb' }}
              />
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* ── Core Colors ── */}
      <Section title="Colors" icon="🎨">
        <div className="grid grid-cols-2 gap-2">
          <ThemeColorPicker label="Primary" value={theme.primaryColor} onChange={(v) => setTheme({ primaryColor: v })} />
          <ThemeColorPicker label="Secondary" value={theme.secondaryColor} onChange={(v) => setTheme({ secondaryColor: v })} />
          <ThemeColorPicker label="Heading" value={theme.headingColor} onChange={(v) => setTheme({ headingColor: v })} />
          <ThemeColorPicker label="Body" value={theme.bodyColor} onChange={(v) => setTheme({ bodyColor: v })} />
          <ThemeColorPicker label="Accent" value={theme.accentColor} onChange={(v) => setTheme({ accentColor: v })} />
          <ThemeColorPicker label="Link" value={theme.linkColor} onChange={(v) => setTheme({ linkColor: v })} />
        </div>
      </Section>

      {/* ── Page Background ── */}
      <Section title="Page Background" icon="🖼️">
        <ThemeColorPicker label="Background" value={theme.backgroundColor} onChange={(v) => setTheme({ backgroundColor: v })} />
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Background Image URL</label>
          <input
            type="text"
            value={theme.backgroundImage || ''}
            onChange={(e) => setTheme({ backgroundImage: e.target.value || undefined })}
            placeholder="https://..."
            className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
          />
        </div>
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Background Gradient</label>
          <input
            type="text"
            value={theme.backgroundGradient || ''}
            onChange={(e) => setTheme({ backgroundGradient: e.target.value || undefined })}
            placeholder="linear-gradient(135deg, #fff, #f0f0f0)"
            className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white font-mono"
          />
        </div>
      </Section>

      {/* ── Header Bar ── */}
      <Section title="Header Bar" icon="📌">
        <ThemeColorPicker label="Header BG" value={theme.headerBackgroundColor} onChange={(v) => setTheme({ headerBackgroundColor: v })} />
        <ThemeColorPicker label="Header Text" value={theme.headerTextColor} onChange={(v) => setTheme({ headerTextColor: v })} />
      </Section>

      {/* ── Sidebar & Dividers ── */}
      <Section title="Sidebar & Dividers" icon="▦">
        <ThemeColorPicker label="Sidebar Color" value={theme.sidebarColor} onChange={(v) => setTheme({ sidebarColor: v })} />
        <div>
          <label className="block text-[10px] text-gray-400 mb-1">Sidebar Width</label>
          <select
            value={theme.sidebarWidth || '35%'}
            onChange={(e) => setTheme({ sidebarWidth: e.target.value })}
            className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
          >
            <option value="25%">25% (narrow)</option>
            <option value="30%">30%</option>
            <option value="35%">35% (default)</option>
            <option value="40%">40%</option>
            <option value="50%">50% (half)</option>
          </select>
        </div>
        <ThemeColorPicker label="Divider Color" value={theme.sectionDividerColor} onChange={(v) => setTheme({ sectionDividerColor: v })} />
        <ThemeColorPicker label="Border Color" value={theme.borderColor} onChange={(v) => setTheme({ borderColor: v })} />
      </Section>

      {/* ── Typography ── */}
      <Section title="Typography" icon="🔤">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">Body Font</label>
            <select
              value={theme.fontFamily}
              onChange={(e) => setTheme({ fontFamily: e.target.value })}
              className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">Heading Font</label>
            <select
              value={theme.headingFont}
              onChange={(e) => setTheme({ headingFont: e.target.value })}
              className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">Base Size</label>
            <select
              value={theme.fontSize}
              onChange={(e) => setTheme({ fontSize: Number(e.target.value) })}
              className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
            >
              {[10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24].map((sz) => (
                <option key={sz} value={sz}>{sz}px</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">Line Height</label>
            <select
              value={theme.lineHeight}
              onChange={(e) => setTheme({ lineHeight: Number(e.target.value) })}
              className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
            >
              {[1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2, 2.2, 2.5].map((lh) => (
                <option key={lh} value={lh}>{lh}</option>
              ))}
            </select>
          </div>
        </div>
      </Section>

      {/* ── Page Margins ── */}
      <Section title="Page Margins" icon="📐">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">Top</label>
            <input
              type="number"
              value={theme.margins.top}
              onChange={(e) => setTheme({ margins: { ...theme.margins, top: Number(e.target.value) } })}
              className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
            />
          </div>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">Bottom</label>
            <input
              type="number"
              value={theme.margins.bottom}
              onChange={(e) => setTheme({ margins: { ...theme.margins, bottom: Number(e.target.value) } })}
              className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
            />
          </div>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">Left</label>
            <input
              type="number"
              value={theme.margins.left}
              onChange={(e) => setTheme({ margins: { ...theme.margins, left: Number(e.target.value) } })}
              className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
            />
          </div>
          <div>
            <label className="block text-[10px] text-gray-400 mb-1">Right</label>
            <input
              type="number"
              value={theme.margins.right}
              onChange={(e) => setTheme({ margins: { ...theme.margins, right: Number(e.target.value) } })}
              className="w-full text-xs px-2 py-1 border border-gray-200 rounded bg-white"
            />
          </div>
        </div>
      </Section>

      {/* ── Reset ── */}
      <div className="px-3 py-3">
        <button
          onClick={() => setTheme({
            primaryColor: '#2563eb',
            secondaryColor: '#64748b',
            headingColor: '#1e293b',
            bodyColor: '#475569',
            accentColor: '#0ea5e9',
            fontFamily: 'Inter, system-ui, sans-serif',
            headingFont: 'Inter, system-ui, sans-serif',
            fontSize: 14,
            lineHeight: 1.5,
            margins: { top: 20, right: 20, bottom: 20, left: 20 },
            backgroundColor: undefined,
            backgroundImage: undefined,
            backgroundGradient: undefined,
            sidebarColor: undefined,
            sidebarWidth: undefined,
            headerBackgroundColor: undefined,
            headerTextColor: undefined,
            sectionDividerColor: undefined,
            borderColor: undefined,
            linkColor: undefined,
          })}
          className="w-full text-xs text-gray-500 hover:text-gray-700 py-1.5 border border-gray-200 rounded hover:bg-gray-50 transition"
        >
          Reset to Defaults
        </button>
      </div>
    </div>
  );
};


