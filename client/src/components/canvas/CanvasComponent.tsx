import React, { useRef, useCallback } from 'react';
import { useCVStore } from '../../store/cv-store';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  CVComponent,
  HeaderContent,
  SectionContent,
  TextContent,
  ExperienceItemContent,
  EducationItemContent,
  SkillListContent,
  ProjectItemContent,
  CertificationItemContent,
  LanguageItemContent,
  ReferenceItemContent,
  DividerContent,
  SpacerContent,
  RowContent,
  ColumnsContent,
} from '../../types/cv-state';

// ─── Inline Editable Text ───
const EditableText: React.FC<{
  value: string;
  onChange: (val: string) => void;
  className?: string;
  placeholder?: string;
  tag?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'div';
  style?: React.CSSProperties;
}> = ({ value, onChange, className = '', placeholder = 'Click to edit...', tag: Tag = 'span', style }) => {
  const handleBlur = useCallback(
    (e: React.FocusEvent<HTMLElement>) => {
      const newText = e.currentTarget.textContent || '';
      if (newText !== value) onChange(newText);
    },
    [value, onChange]
  );

  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      onBlur={handleBlur}
      className={`outline-none ${className}`}
      data-placeholder={placeholder}
      style={style}
    >
      {value}
    </Tag>
  );
};

// ─── Sortable child item for nested DnD ───
const SortableChildItem: React.FC<{ childId: string; parentType: string }> = ({ childId, parentType }) => {
  const components = useCVStore((s) => s.components);
  const child = components[childId];
  if (!child || child.visible === false) return null;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: childId });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={parentType === 'row' || parentType === 'columns' ? 'flex-1 min-w-0' : ''}
    >
      <CanvasComponentRenderer component={child} />
    </div>
  );
};

// ─── Child Component Renderer ───
const ChildRenderer: React.FC<{ childIds: string[]; parentType: string }> = ({ childIds, parentType }) => {
  return (
    <SortableContext items={childIds} strategy={verticalListSortingStrategy}>
      {childIds.map((childId) => (
        <SortableChildItem key={childId} childId={childId} parentType={parentType} />
      ))}
    </SortableContext>
  );
};

// ─── Component Renderers ───
function renderContent(component: CVComponent, updateContent: (id: string, content: Record<string, unknown>) => void, theme: import('../../types/cv-state').CVTheme) {
  const { id, type, content, style } = component;

  // Theme-aware defaults
  const headingColor = theme.headingColor || '#1e293b';
  const bodyColor = theme.bodyColor || '#475569';
  const secondaryColor = theme.secondaryColor || '#64748b';
  const accentColor = theme.accentColor || '#0ea5e9';
  const primaryColor = theme.primaryColor || '#2563eb';
  const linkColor = theme.linkColor || primaryColor;
  const borderColor = theme.borderColor || '#e2e8f0';

  switch (type) {
    case 'header': {
      const c = content as HeaderContent;
      const headerBg = style.backgroundColor || theme.headerBackgroundColor;
      const headerText = style.color || theme.headerTextColor || headingColor;
      return (
        <div
          className="flex items-start gap-4"
          style={{
            backgroundColor: headerBg,
            color: headerText,
            padding: headerBg ? '16px' : undefined,
            borderRadius: headerBg ? '8px' : undefined,
          }}
        >
          {c.photo && (
            <img src={c.photo} alt="" className="w-16 h-16 rounded-full object-cover flex-shrink-0" />
          )}
          <div className="flex-1">
            <EditableText
              tag="h1"
              value={c.name}
              onChange={(v) => updateContent(id, { name: v })}
              className="text-2xl font-bold block"
              placeholder="Full Name"
            />
            <EditableText
              tag="p"
              value={c.title}
              onChange={(v) => updateContent(id, { title: v })}
              className="text-base mt-0.5 block"
              style={{ color: style.color ? undefined : secondaryColor }}
              placeholder="Professional Title"
            />
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm" style={{ color: secondaryColor }}>
              {c.contact?.email && <span>✉ <a href={`mailto:${c.contact.email}`} style={{ color: linkColor }}>{c.contact.email}</a></span>}
              {c.contact?.phone && <span>☎ {c.contact.phone}</span>}
              {c.contact?.linkedin && <span>🔗 <a href={c.contact.linkedin} style={{ color: linkColor }} target="_blank" rel="noopener noreferrer">LinkedIn</a></span>}
              {c.contact?.website && <span>🌐 <a href={c.contact.website} style={{ color: linkColor }} target="_blank" rel="noopener noreferrer">Website</a></span>}
              {c.contact?.location && <span>📍 {c.contact.location}</span>}
            </div>
          </div>
        </div>
      );
    }

    case 'section': {
      const c = content as SectionContent;
      const dividerColor = style.borderColor || theme.sectionDividerColor || primaryColor;
      return (
        <div>
          <div
            style={{
              borderBottom: `2px solid ${dividerColor}`,
              paddingBottom: '4px',
              marginBottom: '12px',
            }}
          >
            <EditableText
              tag="h2"
              value={c.title}
              onChange={(v) => updateContent(id, { title: v })}
              className="text-lg font-semibold block"
              style={{ color: style.color ? undefined : primaryColor }}
              placeholder="Section Title"
            />
          </div>
        </div>
      );
    }

    case 'text': {
      const c = content as TextContent;
      return (
        <EditableText
          tag="p"
          value={c.text}
          onChange={(v) => updateContent(id, { text: v })}
          className="block"
          placeholder="Enter text..."
        />
      );
    }

    case 'experience-item': {
      const c = content as ExperienceItemContent;
      return (
        <div className="mb-4">
          <div className="flex justify-between items-start">
            <EditableText
              tag="h3"
              value={c.role}
              onChange={(v) => updateContent(id, { role: v })}
              className="font-semibold text-base"
              style={{ color: style.color ? undefined : headingColor }}
              placeholder="Job Title"
            />
            <span className="text-sm flex-shrink-0 ml-4" style={{ color: secondaryColor }}>
              <EditableText
                value={c.startDate}
                onChange={(v) => updateContent(id, { startDate: v })}
                placeholder="Start"
              />
              {' – '}
              <EditableText
                value={c.current ? 'Present' : c.endDate}
                onChange={(v) => updateContent(id, { endDate: v })}
                placeholder="End"
              />
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm" style={{ color: secondaryColor }}>
            <EditableText
              value={c.company}
              onChange={(v) => updateContent(id, { company: v })}
              placeholder="Company"
            />
            {c.location && (
              <>
                <span>·</span>
                <EditableText
                  value={c.location}
                  onChange={(v) => updateContent(id, { location: v })}
                  placeholder="Location"
                />
              </>
            )}
          </div>
          {c.bullets.length > 0 && (
            <ul className="mt-2 space-y-1">
              {c.bullets.map((bullet, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="mt-1.5 flex-shrink-0" style={{ color: primaryColor }}>•</span>
                  <EditableText
                    value={bullet}
                    onChange={(v) => {
                      const newBullets = [...c.bullets];
                      newBullets[i] = v;
                      updateContent(id, { bullets: newBullets });
                    }}
                    className="flex-1"
                    style={{ color: style.color ? undefined : bodyColor }}
                    placeholder="Achievement..."
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    }

    case 'education-item': {
      const c = content as EducationItemContent;
      return (
        <div className="mb-3">
          <div className="flex justify-between items-start">
            <div>
              <EditableText
                tag="h3"
                value={c.degree}
                onChange={(v) => updateContent(id, { degree: v })}
                className="font-semibold"
                style={{ color: style.color ? undefined : headingColor }}
                placeholder="Degree"
              />
              <EditableText
                value={c.school}
                onChange={(v) => updateContent(id, { school: v })}
                className="text-sm"
                style={{ color: style.color ? undefined : secondaryColor }}
                placeholder="School"
              />
            </div>
            <EditableText
              value={c.year}
              onChange={(v) => updateContent(id, { year: v })}
              className="text-sm flex-shrink-0"
              style={{ color: style.color ? undefined : secondaryColor }}
              placeholder="Year"
            />
          </div>
          {c.honors && (
            <EditableText
              value={c.honors}
              onChange={(v) => updateContent(id, { honors: v })}
              className="text-sm mt-0.5"
              style={{ color: style.color ? undefined : secondaryColor }}
              placeholder="Honors"
            />
          )}
        </div>
      );
    }

    case 'skill-list': {
      const c = content as SkillListContent;
      return (
        <div>
          {c.title && (
            <EditableText
              tag="h3"
              value={c.title}
              onChange={(v) => updateContent(id, { title: v })}
              className="font-semibold text-sm mb-1"
              style={{ color: style.color ? undefined : headingColor }}
            />
          )}
          <div className="flex flex-wrap gap-2">
            {c.skills.map((skill, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded text-sm"
                style={{ backgroundColor: theme.borderColor || '#f1f5f9' }}
              >
                <EditableText
                  value={skill.name}
                  onChange={(v) => {
                    const newSkills = [...c.skills];
                    newSkills[i] = { ...newSkills[i], name: v };
                    updateContent(id, { skills: newSkills });
                  }}
                  placeholder="Skill"
                />
                {skill.level && (
                  <span className="ml-1.5" style={{ color: accentColor }}>
                    {'★'.repeat(skill.level)}{'☆'.repeat(5 - skill.level)}
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      );
    }

    case 'project-item': {
      const c = content as ProjectItemContent;
      return (
        <div className="mb-3">
          <div className="flex items-center gap-2">
            <EditableText
              tag="h3"
              value={c.name}
              onChange={(v) => updateContent(id, { name: v })}
              className="font-semibold"
              style={{ color: style.color ? undefined : headingColor }}
              placeholder="Project Name"
            />
            {c.url && (
              <a href={c.url} className="text-sm hover:underline" style={{ color: linkColor }} target="_blank" rel="noopener noreferrer">
                ↗
              </a>
            )}
          </div>
          <EditableText
            value={c.description}
            onChange={(v) => updateContent(id, { description: v })}
            className="text-sm mt-0.5 block"
            style={{ color: style.color ? undefined : bodyColor }}
            placeholder="Description..."
          />
          {c.technologies && c.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {c.technologies.map((tech, i) => (
                <span
                  key={i}
                  className="text-xs px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: theme.backgroundColor ? `${accentColor}15` : '#eff6ff', color: accentColor }}
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }

    case 'certification-item': {
      const c = content as CertificationItemContent;
      return (
        <div className="mb-2">
          <EditableText
            tag="h3"
            value={c.name}
            onChange={(v) => updateContent(id, { name: v })}
            className="font-semibold text-sm"
            style={{ color: style.color ? undefined : headingColor }}
            placeholder="Certification"
          />
          <div className="flex gap-2 text-sm" style={{ color: secondaryColor }}>
            <EditableText
              value={c.issuer}
              onChange={(v) => updateContent(id, { issuer: v })}
              placeholder="Issuer"
            />
            <span>·</span>
            <EditableText
              value={c.date}
              onChange={(v) => updateContent(id, { date: v })}
              placeholder="Date"
            />
          </div>
        </div>
      );
    }

    case 'language-item': {
      const c = content as LanguageItemContent;
      return (
        <div className="flex items-center gap-3 mb-2">
          <EditableText
            value={c.name}
            onChange={(v) => updateContent(id, { name: v })}
            className="font-medium text-sm"
            style={{ color: style.color ? undefined : bodyColor }}
            placeholder="Language"
          />
          <EditableText
            value={c.proficiency}
            onChange={(v) => updateContent(id, { proficiency: v })}
            className="text-sm"
            style={{ color: style.color ? undefined : secondaryColor }}
            placeholder="Level"
          />
        </div>
      );
    }

    case 'reference-item': {
      const c = content as ReferenceItemContent;
      return (
        <div className="mb-2 text-sm">
          <EditableText
            value={c.name}
            onChange={(v) => updateContent(id, { name: v })}
            className="font-semibold"
            style={{ color: style.color ? undefined : headingColor }}
            placeholder="Name"
          />
          <div style={{ color: secondaryColor }}>
            <EditableText
              value={`${c.title}${c.company ? `, ${c.company}` : ''}`}
              onChange={(v) => updateContent(id, { title: v })}
              placeholder="Title, Company"
            />
          </div>
          {c.contact && (
            <EditableText
              value={c.contact}
              onChange={(v) => updateContent(id, { contact: v })}
              style={{ color: style.color ? undefined : secondaryColor }}
              placeholder="Contact info"
            />
          )}
        </div>
      );
    }

    case 'divider': {
      const c = content as DividerContent;
      return (
        <hr
          style={{
            borderStyle: c.style || 'solid',
            borderWidth: `${c.thickness || 1}px`,
            borderColor: c.color || borderColor,
          }}
          className="my-2"
        />
      );
    }

    case 'spacer': {
      const c = content as SpacerContent;
      return <div style={{ height: `${c.height}px` }} />;
    }

    case 'image': {
      const c = content as import('../../types/cv-state').ImageContent;
      if (!c.src) {
        return (
          <div className="flex items-center justify-center h-32 border-2 border-dashed border-gray-300 rounded-lg text-gray-400 text-sm">
            <div className="text-center">
              <div className="text-2xl mb-1">🖼️</div>
              <p>Click to add image URL</p>
            </div>
          </div>
        );
      }
      return (
        <img
          src={c.src}
          alt={c.alt || ''}
          style={{
            width: c.width || '100%',
            height: c.height || 'auto',
            borderRadius: c.borderRadius || '0',
            objectFit: c.objectFit || 'cover',
          }}
          className="block"
        />
      );
    }

    case 'columns': {
      const c = content as ColumnsContent;
      const count = c.count || 2;
      return (
        <div
          className="flex"
          style={{ gap: `${c.gap || 16}px` }}
        >
          <ChildRenderer childIds={component.children} parentType="columns" />
        </div>
      );
    }

    case 'column': {
      return (
        <div className="flex-1 min-w-0 flex flex-col">
          <ChildRenderer childIds={component.children} parentType="column" />
        </div>
      );
    }

    case 'row': {
      const c = content as RowContent;
      return (
        <div
          className="flex flex-row"
          style={{
            gap: `${c.gap || 16}px`,
            alignItems: c.alignItems || 'stretch',
            justifyContent: c.justifyContent || 'flex-start',
          }}
        >
          <ChildRenderer childIds={component.children} parentType="row" />
        </div>
      );
    }

    default:
      return (
        <div className="text-gray-400 text-sm italic">
          Unknown component type: {type}
        </div>
      );
  }
}

// ─── Main Component Renderer ───
export const CanvasComponentRenderer: React.FC<{ component: CVComponent }> = ({ component }) => {
  const updateContent = useCVStore((s) => s.updateContent);
  const theme = useCVStore((s) => s.theme);
  const selectedId = useCVStore((s) => s.selectedId);
  const selectComponent = useCVStore((s) => s.selectComponent);
  const previewMode = useCVStore((s) => s.previewMode);
  const { style, type, id } = component;
  const isSelected = selectedId === id;
  const isContainer = type === 'columns' || type === 'row' || type === 'column';
  const isEmpty = isContainer && (!component.children || component.children.length === 0);

  const handleClick = (e: React.MouseEvent) => {
    if (previewMode) return;
    e.stopPropagation();
    selectComponent(id);
  };

  return (
    <div
      onClick={handleClick}
      role={!previewMode && isContainer ? 'button' : undefined}
      tabIndex={!previewMode && isContainer ? 0 : undefined}
      className={`cv-component-renderer ${isContainer ? 'cv-container' : ''} ${!previewMode && isSelected ? 'cv-selected' : ''}`}
      style={{
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        fontFamily: style.fontFamily,
        color: style.color,
        backgroundColor: style.backgroundColor,
        textAlign: style.textAlign,
        marginTop: style.marginTop,
        marginBottom: style.marginBottom,
        marginLeft: style.marginLeft,
        marginRight: style.marginRight,
        paddingTop: style.paddingTop,
        paddingBottom: style.paddingBottom,
        paddingLeft: style.paddingLeft,
        paddingRight: style.paddingRight,
        borderRadius: style.borderRadius,
        lineHeight: style.lineHeight,
        outline: !previewMode && isContainer ? (isSelected ? '2px solid #3b82f6' : '1px dashed #cbd5e1') : undefined,
        outlineOffset: !previewMode && isContainer ? '-2px' : undefined,
        minHeight: !previewMode && isContainer ? '40px' : undefined,
        position: 'relative',
        cursor: previewMode ? 'default' : 'pointer',
      }}
    >
      {/* Container label — hidden in preview mode */}
      {!previewMode && isContainer && (
        <div
          className="pointer-events-none select-none absolute top-0 left-0 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-br"
          style={{
            backgroundColor: isSelected ? '#3b82f6' : '#f1f5f9',
            color: isSelected ? '#ffffff' : '#94a3b8',
            zIndex: 10,
          }}
        >
          {type === 'columns' ? 'Columns' : type === 'row' ? 'Row' : 'Column'}
        </div>
      )}
      {/* Empty container tooltip — hidden in preview mode */}
      {!previewMode && isEmpty && isSelected && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-xs text-blue-400 font-medium bg-white/80 px-3 py-1 rounded-full border border-blue-200">
            Click a component in the library to add inside
          </div>
        </div>
      )}
      {renderContent(component, updateContent, theme)}
    </div>
  );
};
