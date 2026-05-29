import React, { useState } from 'react';
import { useCVStore } from '../../store/cv-store';

const FONT_FAMILIES = [
  'Inter, system-ui, sans-serif',
  'Georgia, serif',
  'Menlo, monospace',
  'Arial, sans-serif',
  'Times New Roman, serif',
];

const FONT_SIZES = [10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32];

const FONT_WEIGHTS = [
  { label: 'Light', value: '300' as const },
  { label: 'Regular', value: 'normal' as const },
  { label: 'Medium', value: '500' as const },
  { label: 'Bold', value: 'bold' as const },
];

const COLORS = [
  '#1e293b', '#334155', '#475569', '#64748b', '#94a3b8',
  '#2563eb', '#0ea5e9', '#059669', '#d97706', '#dc2626',
  '#7c3aed', '#db2777', '#000000', '#ffffff',
];

interface StyleToolbarProps {
  componentId: string;
}

export const StyleToolbar: React.FC<StyleToolbarProps> = ({ componentId }) => {
  const { components, updateStyle, removeComponent, duplicateComponent } = useCVStore();
  const component = components[componentId];
  const [showColorPicker, setShowColorPicker] = useState(false);

  if (!component) return null;

  const currentStyle = component.style;

  return (
    <div
      className="absolute -top-12 left-1/2 -translate-x-1/2 z-50 bg-white rounded-lg shadow-lg border border-gray-200 flex items-center gap-1 px-2 py-1"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Font Size */}
      <select
        value={currentStyle.fontSize || 14}
        onChange={(e) => updateStyle(componentId, { fontSize: Number(e.target.value) })}
        className="text-xs border border-gray-200 rounded px-1 py-0.5 bg-white"
      >
        {FONT_SIZES.map((size) => (
          <option key={size} value={size}>{size}px</option>
        ))}
      </select>

      {/* Bold */}
      <button
        onClick={() =>
          updateStyle(componentId, {
            fontWeight: currentStyle.fontWeight === 'bold' ? 'normal' : 'bold',
          })
        }
        className={`p-1 rounded text-xs ${
          currentStyle.fontWeight === 'bold' ? 'bg-gray-200' : 'hover:bg-gray-100'
        }`}
      >
        <strong>B</strong>
      </button>

      {/* Italic (via font-style — we'll store it in style) */}
      <button
        onClick={() =>
          updateStyle(componentId, {
            fontStyle: (currentStyle as Record<string, unknown>).fontStyle === 'italic' ? 'normal' : 'italic',
          })
        }
        className={`p-1 rounded text-xs ${
          (currentStyle as Record<string, unknown>).fontStyle === 'italic' ? 'bg-gray-200' : 'hover:bg-gray-100'
        }`}
      >
        <em>I</em>
      </button>

      {/* Text Align */}
      <div className="flex">
        {(['left', 'center', 'right'] as const).map((align) => (
          <button
            key={align}
            onClick={() => updateStyle(componentId, { textAlign: align })}
            className={`p-1 rounded text-xs ${
              currentStyle.textAlign === align ? 'bg-gray-200' : 'hover:bg-gray-100'
            }`}
          >
            {align === 'left' && '⬱'}
            {align === 'center' && '☰'}
            {align === 'right' && '⤃'}
          </button>
        ))}
      </div>

      {/* Color */}
      <div className="relative">
        <button
          onClick={() => setShowColorPicker(!showColorPicker)}
          className="w-6 h-6 rounded border border-gray-200"
          style={{ backgroundColor: currentStyle.color || '#1e293b' }}
        />
        {showColorPicker && (
          <div className="absolute top-full left-0 mt-1 p-2 bg-white rounded shadow-lg border border-gray-200 grid grid-cols-5 gap-1 z-50">
            {COLORS.map((color) => (
              <button
                key={color}
                onClick={() => {
                  updateStyle(componentId, { color });
                  setShowColorPicker(false);
                }}
                className="w-5 h-5 rounded border border-gray-200 hover:scale-110 transition"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Separator */}
      <div className="w-px h-5 bg-gray-200 mx-0.5" />

      {/* Duplicate */}
      <button
        onClick={() => duplicateComponent(componentId)}
        className="p-1 rounded text-xs hover:bg-gray-100"
        title="Duplicate"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      </button>

      {/* Delete */}
      <button
        onClick={() => removeComponent(componentId)}
        className="p-1 rounded text-xs hover:bg-red-50 text-red-500"
        title="Delete"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
};
