import React, { useState } from 'react';
import { useCVStore } from '../../store/cv-store';
import { CVTemplate, CVProjectState } from '../../types/cv-state';
import { BUILT_IN_TEMPLATES } from '../../lib/templates';

const CATEGORIES = [
  { id: 'all', label: 'All', icon: '📋' },
  { id: 'professional', label: 'Professional', icon: '👔' },
  { id: 'modern', label: 'Modern', icon: '🌙' },
  { id: 'creative', label: 'Creative', icon: '🎨' },
  { id: 'minimal', label: 'Minimal', icon: '✨' },
  { id: 'academic', label: 'Academic', icon: '🎓' },
] as const;

const LOCAL_STORAGE_KEY = 'cv-builder-user-templates';

function loadUserTemplates(): CVTemplate[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveUserTemplates(templates: CVTemplate[]) {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(templates));
}

// ─── Mini preview of template ───
const TemplatePreview: React.FC<{ state: CVProjectState; theme: CVTemplate }> = ({ state, theme }) => {
  const t = state.theme;
  const count = state.componentOrder.length;
  return (
    <div
      className="w-full aspect-[210/297] rounded-md overflow-hidden relative border border-gray-200"
      style={{
        backgroundColor: t.backgroundColor || '#ffffff',
        padding: '4px',
      }}
    >
      <div style={{ fontFamily: t.fontFamily, fontSize: 3, lineHeight: 1.2 }}>
        {/* Simulated header */}
        <div
          style={{
            backgroundColor: t.headerBackgroundColor || 'transparent',
            color: t.headerTextColor || t.headingColor,
            fontWeight: 'bold',
            fontSize: 4.5,
            marginBottom: 2,
            padding: t.headerBackgroundColor ? '2px 3px' : 0,
          }}
        >
          {theme.name} Template
        </div>
        {/* Simulated lines */}
        {Array.from({ length: Math.min(count, 12) }).map((_, i) => (
          <div
            key={i}
            style={{
              height: 1.5,
              backgroundColor: t.secondaryColor || '#94a3b8',
              opacity: 0.3,
              marginBottom: 2,
              marginLeft: i % 3 === 0 ? 0 : 3,
              width: i % 4 === 0 ? '100%' : i % 4 === 1 ? '85%' : i % 4 === 2 ? '70%' : '60%',
            }}
          />
        ))}
      </div>
      {/* Category badge */}
      <div className="absolute bottom-1 left-1 text-[6px] px-1 py-0.5 rounded-sm bg-black/20 text-white">
        {count} components
      </div>
    </div>
  );
};

// ─── Save Template Modal ───
const SaveTemplateModal: React.FC<{
  onClose: () => void;
  onSave: (name: string, description: string, category: CVTemplate['category']) => void;
}> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CVTemplate['category']>('professional');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl p-6 w-96" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Save as Template</h3>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Template Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Custom Template"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief description..."
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CVTemplate['category'])}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
            >
              <option value="professional">Professional</option>
              <option value="modern">Modern</option>
              <option value="creative">Creative</option>
              <option value="minimal">Minimal</option>
              <option value="academic">Academic</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
            Cancel
          </button>
          <button
            onClick={() => { if (name.trim()) onSave(name.trim(), description.trim(), category); }}
            disabled={!name.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-50"
          >
            Save Template
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Gallery ───
export const TemplateGallery: React.FC<{
  onApply: (template: CVTemplate) => void;
  onClose: () => void;
}> = ({ onApply, onClose }) => {
  const [category, setCategory] = useState<string>('all');
  const [userTemplates, setUserTemplates] = useState<CVTemplate[]>(loadUserTemplates());
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const exportState = useCVStore((s) => s.exportState);

  const allTemplates = [...BUILT_IN_TEMPLATES, ...userTemplates];
  const filtered = category === 'all' ? allTemplates : allTemplates.filter((t) => t.category === category);

  const handleSaveTemplate = (name: string, description: string, cat: CVTemplate['category']) => {
    const current = exportState();
    const template: CVTemplate = {
      id: `user-${Date.now()}`,
      name,
      description,
      category: cat,
      builtIn: false,
      state: JSON.parse(JSON.stringify(current)),
    };
    const updated = [...userTemplates, template];
    saveUserTemplates(updated);
    setUserTemplates(updated);
    setShowSaveModal(false);
  };

  const handleDeleteUserTemplate = (id: string) => {
    const updated = userTemplates.filter((t) => t.id !== id);
    saveUserTemplates(updated);
    setUserTemplates(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-[780px] max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Template Gallery</h2>
            <p className="text-sm text-gray-500 mt-0.5">Choose a template to start, or save your current design</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSaveModal(true)}
              className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
            >
              💾 Save Current as Template
            </button>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-1 px-6 py-3 border-b border-gray-100 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-full transition whitespace-nowrap ${
                category === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* Template Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-3 gap-5">
            {filtered.map((template) => (
              <div
                key={template.id}
                className="group relative cursor-pointer"
                onMouseEnter={() => setHoveredId(template.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div className={`rounded-xl overflow-hidden border-2 transition-all ${
                  hoveredId === template.id ? 'border-blue-500 shadow-lg scale-[1.02]' : 'border-gray-200'
                }`}>
                  <TemplatePreview state={template.state} theme={template} />

                  {/* Overlay on hover */}
                  {hoveredId === template.id && (
                    <div className="absolute inset-0 bg-blue-600/80 flex flex-col items-center justify-center gap-2 rounded-xl">
                      <button
                        onClick={() => { onApply(template); onClose(); }}
                        className="px-5 py-2 bg-white text-blue-600 text-sm font-semibold rounded-lg hover:bg-blue-50 transition"
                      >
                        Use Template
                      </button>
                      {!template.builtIn && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteUserTemplate(template.id); }}
                          className="px-3 py-1 text-xs text-white/80 hover:text-white border border-white/30 rounded-lg"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Label */}
                <div className="mt-2 px-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-800">{template.name}</h3>
                    {!template.builtIn && (
                      <span className="text-[9px] px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded">Custom</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{template.description}</p>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16 text-gray-400">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-sm">No templates in this category</p>
            </div>
          )}
        </div>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <SaveTemplateModal
          onClose={() => setShowSaveModal(false)}
          onSave={handleSaveTemplate}
        />
      )}
    </div>
  );
};
