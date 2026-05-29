import React from 'react';
import { useCVStore, generateId } from '../../store/cv-store';
import {
  CVComponent,
  CVComponentType,
  HeaderContent,
  SectionContent,
  TextContent,
  ExperienceItemContent,
  EducationItemContent,
  SkillListContent,
  DividerContent,
  SpacerContent,
  ColumnsContent,
  ImageContent,
} from '../../types/cv-state';

// ─── Component templates for the library ───
interface LibraryItem {
  type: CVComponentType;
  label: string;
  icon: string;
  description: string;
  createDefault: () => CVComponent;
  createDefaultWithChildren?: () => { parent: CVComponent; children: Record<string, CVComponent> };
}

const LIBRARY_ITEMS: LibraryItem[] = [
  {
    type: 'header',
    label: 'Header',
    icon: '👤',
    description: 'Name, title, photo, contact info',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'header',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 16 },
      content: {
        name: 'Your Name',
        title: 'Professional Title',
        contact: { email: 'email@example.com', phone: '+1 234 567 890', location: 'City, Country' },
      } as HeaderContent,
      children: [],
    }),
  },
  {
    type: 'section',
    label: 'Section',
    icon: '📂',
    description: 'Section with title and divider',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'section',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginTop: 16, marginBottom: 8 },
      content: { title: 'New Section' } as SectionContent,
      children: [],
    }),
  },
  {
    type: 'text',
    label: 'Text Block',
    icon: '📝',
    description: 'Free-form text paragraph',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'text',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 8 },
      content: { text: 'Enter your text here...', variant: 'body' } as TextContent,
      children: [],
    }),
  },
  {
    type: 'experience-item',
    label: 'Experience',
    icon: '💼',
    description: 'Work experience entry',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'experience-item',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 12 },
      content: {
        role: 'Job Title',
        company: 'Company Name',
        startDate: '2020',
        endDate: '2024',
        current: false,
        bullets: ['Key achievement or responsibility', 'Another accomplishment'],
        location: 'City',
      } as ExperienceItemContent,
      children: [],
    }),
  },
  {
    type: 'education-item',
    label: 'Education',
    icon: '🎓',
    description: 'Education entry',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'education-item',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 12 },
      content: {
        degree: 'Degree Name',
        school: 'University Name',
        year: '2016 – 2020',
        honors: '',
      } as EducationItemContent,
      children: [],
    }),
  },
  {
    type: 'skill-list',
    label: 'Skills',
    icon: '⚡',
    description: 'Skill tags with optional levels',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'skill-list',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 12 },
      content: {
        title: '',
        skills: [
          { name: 'JavaScript', level: 4 },
          { name: 'Python', level: 3 },
          { name: 'React', level: 4 },
        ],
      } as SkillListContent,
      children: [],
    }),
  },
  {
    type: 'project-item',
    label: 'Project',
    icon: '🚀',
    description: 'Portfolio project entry',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'project-item',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 12 },
      content: {
        name: 'Project Name',
        description: 'Brief project description...',
        url: '',
        technologies: ['React', 'Node.js'],
      } as import('../../types/cv-state').ProjectItemContent,
      children: [],
    }),
  },
  {
    type: 'certification-item',
    label: 'Certification',
    icon: '📜',
    description: 'Certification or license',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'certification-item',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 8 },
      content: { name: 'Certification Name', issuer: 'Issuing Body', date: '2024' } as import('../../types/cv-state').CertificationItemContent,
      children: [],
    }),
  },
  {
    type: 'language-item',
    label: 'Language',
    icon: '🌐',
    description: 'Language proficiency',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'language-item',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 4 },
      content: { name: 'English', proficiency: 'Fluent' } as import('../../types/cv-state').LanguageItemContent,
      children: [],
    }),
  },
  {
    type: 'reference-item',
    label: 'Reference',
    icon: '🤝',
    description: 'Professional reference',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'reference-item',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 8 },
      content: { name: 'Reference Name', title: 'Title', company: 'Company', contact: '' } as import('../../types/cv-state').ReferenceItemContent,
      children: [],
    }),
  },
  {
    type: 'divider',
    label: 'Divider',
    icon: '➖',
    description: 'Horizontal divider line',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'divider',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginTop: 8, marginBottom: 8 },
      content: { style: 'solid', thickness: 1, color: '#e2e8f0' } as DividerContent,
      children: [],
    }),
  },
  {
    type: 'image',
    label: 'Image',
    icon: '🖼️',
    description: 'Photo, logo, or picture',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'image',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 12 },
      content: { src: '', alt: 'Profile photo', width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover' } as Record<string, unknown>,
      children: [],
    }),
  },
  {
    type: 'columns',
    label: '2 Columns',
    icon: '▦',
    description: 'Two-column layout with child columns',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'columns',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 12 },
      content: { count: 2, gap: 24 } as ColumnsContent,
      children: [],
    }),
    createDefaultWithChildren: () => {
      const colId1 = generateId('comp');
      const colId2 = generateId('comp');
      const parentId = generateId('comp');
      const col1: CVComponent = {
        id: colId1,
        type: 'column',
        position: { x: 0, y: 0 },
        size: { width: '50%', height: 'auto' },
        style: {},
        content: {},
        children: [],
      };
      const col2: CVComponent = {
        id: colId2,
        type: 'column',
        position: { x: 0, y: 0 },
        size: { width: '50%', height: 'auto' },
        style: {},
        content: {},
        children: [],
      };
      return {
        parent: {
          id: parentId,
          type: 'columns',
          position: { x: 0, y: 0 },
          size: { width: '100%', height: 'auto' },
          style: { marginBottom: 12 },
          content: { count: 2, gap: 24 } as ColumnsContent,
          children: [colId1, colId2],
        },
        children: { [colId1]: col1, [colId2]: col2 },
      };
    },
  },
  {
    type: 'columns',
    label: '3 Columns',
    icon: '▧',
    description: 'Three-column layout with child columns',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'columns',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 12 },
      content: { count: 3, gap: 16 } as ColumnsContent,
      children: [],
    }),
    createDefaultWithChildren: () => {
      const colId1 = generateId('comp');
      const colId2 = generateId('comp');
      const colId3 = generateId('comp');
      const parentId = generateId('comp');
      const col1: CVComponent = {
        id: colId1,
        type: 'column',
        position: { x: 0, y: 0 },
        size: { width: '33%', height: 'auto' },
        style: {},
        content: {},
        children: [],
      };
      const col2: CVComponent = {
        id: colId2,
        type: 'column',
        position: { x: 0, y: 0 },
        size: { width: '33%', height: 'auto' },
        style: {},
        content: {},
        children: [],
      };
      const col3: CVComponent = {
        id: colId3,
        type: 'column',
        position: { x: 0, y: 0 },
        size: { width: '33%', height: 'auto' },
        style: {},
        content: {},
        children: [],
      };
      return {
        parent: {
          id: parentId,
          type: 'columns',
          position: { x: 0, y: 0 },
          size: { width: '100%', height: 'auto' },
          style: { marginBottom: 12 },
          content: { count: 3, gap: 16 } as ColumnsContent,
          children: [colId1, colId2, colId3],
        },
        children: { [colId1]: col1, [colId2]: col2, [colId3]: col3 },
      };
    },
  },
  {
    type: 'row',
    label: 'Row',
    icon: '▭',
    description: 'Horizontal row for side-by-side components',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'row',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: { marginBottom: 12 },
      content: { gap: 16, alignItems: 'stretch', justifyContent: 'flex-start' } as import('../../types/cv-state').RowContent,
      children: [],
    }),
  },
  {
    type: 'column',
    label: 'Column',
    icon: '▯',
    description: 'Single column container',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'column',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: {},
      content: {},
      children: [],
    }),
  },
  {
    type: 'spacer',
    label: 'Spacer',
    icon: '↕️',
    description: 'Vertical spacing',
    createDefault: () => ({
      id: generateId('comp'),
      type: 'spacer',
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: {},
      content: { height: 16 } as SpacerContent,
      children: [],
    }),
  },
];

export const ComponentLibrary: React.FC = () => {
  const addComponent = useCVStore((s) => s.addComponent);
  const addChildComponent = useCVStore((s) => s.addChildComponent);
  const selectedId = useCVStore((s) => s.selectedId);
  const components = useCVStore((s) => s.components);

  const selectedComponent = selectedId ? components[selectedId] : null;
  const isContainer = selectedComponent && ['columns', 'row', 'column'].includes(selectedComponent.type);

  const handleAdd = (item: LibraryItem) => {
    // If a container is selected, add as child
    if (isContainer && selectedId) {
      let targetId = selectedId;

      // For columns containers, add non-column children to the first column child
      if (selectedComponent?.type === 'columns' && item.type !== 'column') {
        const firstColumnId = selectedComponent.children?.[0];
        if (firstColumnId) {
          targetId = firstColumnId;
        }
      }

      if (item.createDefaultWithChildren) {
        const { parent, children } = item.createDefaultWithChildren();
        addChildComponent(targetId, parent, children);
      } else {
        const component = item.createDefault();
        addChildComponent(targetId, component);
      }
      return;
    }

    // Otherwise add to top-level
    if (item.createDefaultWithChildren) {
      const { parent, children } = item.createDefaultWithChildren();
      addComponent(parent, undefined, children);
    } else {
      const component = item.createDefault();
      addComponent(component);
    }
  };

  return (
    <div className="p-3">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
        Components
      </h3>
      {isContainer && selectedComponent && (
        <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700">
          <span className="font-semibold">Adding inside:</span>{' '}
          {selectedComponent.type === 'columns'
            ? (selectedComponent.children && selectedComponent.children.length > 0 ? 'First Column' : 'Columns')
            : selectedComponent.type === 'row' ? 'Row' : 'Column'}
          <span className="block text-blue-500 mt-0.5">
            {selectedComponent.type === 'columns' && selectedComponent.children && selectedComponent.children.length > 0
              ? 'Components will go into the first column. Click a Column to add more columns.'
              : 'Click a component below to add it inside this container.'}
          </span>
        </div>
      )}
      <div className="space-y-1.5">
        {LIBRARY_ITEMS.map((item) => (
          <button
            key={item.label}
            onClick={() => handleAdd(item)}
            className="w-full flex items-center gap-2.5 px-2.5 py-2 text-left rounded-lg hover:bg-gray-50 transition group"
          >
            <span className="text-lg flex-shrink-0">{item.icon}</span>
            <div className="min-w-0">
              <div className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                {item.label}
              </div>
              <div className="text-xs text-gray-400 truncate">{item.description}</div>
            </div>
            <svg className="w-4 h-4 text-gray-300 group-hover:text-blue-500 ml-auto flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
};
