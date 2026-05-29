import React from 'react';
import { useCVStore } from '../../store/cv-store';

const TYPE_ICONS: Record<string, string> = {
  header: '👤',
  section: '📂',
  text: '📝',
  'experience-item': '💼',
  'education-item': '🎓',
  'skill-list': '⚡',
  'skill-item': '⚡',
  'project-item': '🚀',
  'certification-item': '📜',
  'language-item': '🌐',
  'reference-item': '🤝',
  divider: '➖',
  spacer: '↕️',
  image: '🖼️',
  columns: '▥',
  column: '▫',
};

const TYPE_LABELS: Record<string, string> = {
  header: 'Header',
  section: 'Section',
  text: 'Text',
  'experience-item': 'Experience',
  'education-item': 'Education',
  'skill-list': 'Skills',
  'project-item': 'Project',
  'certification-item': 'Certification',
  'language-item': 'Language',
  'reference-item': 'Reference',
  divider: 'Divider',
  spacer: 'Spacer',
};

function getComponentLabel(type: string, content: Record<string, unknown>): string {
  switch (type) {
    case 'header':
      return (content as { name?: string }).name || 'Header';
    case 'section':
      return (content as { title?: string }).title || 'Section';
    case 'text':
      return ((content as { text?: string }).text || 'Text').substring(0, 30);
    case 'experience-item':
      return (content as { role?: string }).role || 'Experience';
    case 'education-item':
      return (content as { degree?: string }).degree || 'Education';
    case 'skill-list':
      return 'Skills';
    case 'project-item':
      return (content as { name?: string }).name || 'Project';
    default:
      return TYPE_LABELS[type] || type;
  }
}

const TreeNode: React.FC<{
  id: string;
  index: number;
  depth: number;
  components: Record<string, import('../../types/cv-state').CVComponent>;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}> = ({ id, index, depth, components, selectedId, onSelect, onRemove }) => {
  const comp = components[id];
  if (!comp) return null;

  const isSelected = selectedId === id;
  const label = getComponentLabel(comp.type, comp.content as Record<string, unknown>);
  const hasChildren = comp.children && comp.children.length > 0;

  return (
    <div>
      <div
        onClick={() => onSelect(id)}
        className={`flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer group transition ${
          isSelected
            ? 'bg-blue-50 text-blue-700'
            : 'hover:bg-gray-50 text-gray-600'
        }`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {depth === 0 && (
          <span className="text-xs text-gray-400 w-4 text-right flex-shrink-0">
            {index + 1}
          </span>
        )}
        {depth > 0 && <span className="w-4 flex-shrink-0" />}
        <span className="flex-shrink-0">{TYPE_ICONS[comp.type] || '📦'}</span>
        <span className="text-sm truncate flex-1">{label}</span>
        {hasChildren && (
          <span className="text-xs text-gray-400 flex-shrink-0">({comp.children!.length})</span>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(id);
          }}
          className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition p-0.5"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      {hasChildren && (
        <div>
          {comp.children!.map((childId, childIndex) => (
            <TreeNode
              key={childId}
              id={childId}
              index={childIndex}
              depth={depth + 1}
              components={components}
              selectedId={selectedId}
              onSelect={onSelect}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const ComponentTree: React.FC = () => {
  const { componentOrder, components, selectedId, selectComponent, removeComponent } = useCVStore();

  return (
    <div className="p-3">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
        Component Tree
      </h3>

      {componentOrder.length === 0 ? (
        <div className="text-sm text-gray-400 text-center py-8">
          No components yet. Add from the library or use the form.
        </div>
      ) : (
        <div className="space-y-0.5">
          {componentOrder.map((id, index) => (
            <TreeNode
              key={id}
              id={id}
              index={index}
              depth={0}
              components={components}
              selectedId={selectedId}
              onSelect={selectComponent}
              onRemove={removeComponent}
            />
          ))}
        </div>
      )}
    </div>
  );
};
