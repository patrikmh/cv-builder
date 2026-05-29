import React from 'react';
import { useCVStore, generateId } from '../../store/cv-store';
import { CVFormData, CVComponent } from '../../types/cv-state';

export const CVForm: React.FC = () => {
  const { formData, setFormData } = useCVStore();

  const update = (partial: Partial<CVFormData>) => setFormData(partial);

  return (
    <div className="p-4 space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">📋 CV Data</h3>
        <p className="text-xs text-gray-400 mb-4">
          Fill in your details, then click "Generate CV" to build the canvas.
        </p>
      </div>

      {/* Header */}
      <FormSection title="Header / Contact" icon="👤">
        <InputField
          label="Full Name"
          value={formData.header.name}
          onChange={(v) => update({ header: { ...formData.header, name: v } })}
          placeholder="John Doe"
        />
        <InputField
          label="Professional Title"
          value={formData.header.title}
          onChange={(v) => update({ header: { ...formData.header, title: v } })}
          placeholder="Senior Software Engineer"
        />
        <div className="grid grid-cols-2 gap-2">
          <InputField
            label="Email"
            value={formData.header.contact.email || ''}
            onChange={(v) =>
              update({
                header: {
                  ...formData.header,
                  contact: { ...formData.header.contact, email: v },
                },
              })
            }
            placeholder="john@example.com"
          />
          <InputField
            label="Phone"
            value={formData.header.contact.phone || ''}
            onChange={(v) =>
              update({
                header: {
                  ...formData.header,
                  contact: { ...formData.header.contact, phone: v },
                },
              })
            }
            placeholder="+1 234 567 890"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <InputField
            label="LinkedIn"
            value={formData.header.contact.linkedin || ''}
            onChange={(v) =>
              update({
                header: {
                  ...formData.header,
                  contact: { ...formData.header.contact, linkedin: v },
                },
              })
            }
            placeholder="linkedin.com/in/..."
          />
          <InputField
            label="Website"
            value={formData.header.contact.website || ''}
            onChange={(v) =>
              update({
                header: {
                  ...formData.header,
                  contact: { ...formData.header.contact, website: v },
                },
              })
            }
            placeholder="yoursite.com"
          />
        </div>
        <InputField
          label="Location"
          value={formData.header.contact.location || ''}
          onChange={(v) =>
            update({
              header: {
                ...formData.header,
                contact: { ...formData.header.contact, location: v },
              },
            })
          }
          placeholder="City, Country"
        />
      </FormSection>

      {/* Summary */}
      <FormSection title="Professional Summary" icon="📝">
        <textarea
          value={formData.summary}
          onChange={(e) => update({ summary: e.target.value })}
          placeholder="A brief professional summary highlighting your key strengths and experience..."
          className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-400 resize-none"
          rows={4}
        />
      </FormSection>

      {/* Experience */}
      <FormSection title="Work Experience" icon="💼">
        {formData.experience.map((exp, i) => (
          <div key={i} className="p-3 bg-gray-50 rounded-lg space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-gray-500">#{i + 1}</span>
              <button
                onClick={() => {
                  const updated = formData.experience.filter((_, j) => j !== i);
                  update({ experience: updated });
                }}
                className="text-xs text-red-400 hover:text-red-600"
              >
                Remove
              </button>
            </div>
            <InputField
              label="Role"
              value={exp.role}
              onChange={(v) => {
                const updated = [...formData.experience];
                updated[i] = { ...updated[i], role: v };
                update({ experience: updated });
              }}
              placeholder="Job Title"
            />
            <div className="grid grid-cols-2 gap-2">
              <InputField
                label="Company"
                value={exp.company}
                onChange={(v) => {
                  const updated = [...formData.experience];
                  updated[i] = { ...updated[i], company: v };
                  update({ experience: updated });
                }}
                placeholder="Company"
              />
              <InputField
                label="Location"
                value={exp.location || ''}
                onChange={(v) => {
                  const updated = [...formData.experience];
                  updated[i] = { ...updated[i], location: v };
                  update({ experience: updated });
                }}
                placeholder="City"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <InputField
                label="Start"
                value={exp.startDate}
                onChange={(v) => {
                  const updated = [...formData.experience];
                  updated[i] = { ...updated[i], startDate: v };
                  update({ experience: updated });
                }}
                placeholder="2020"
              />
              <InputField
                label="End"
                value={exp.current ? 'Present' : exp.endDate}
                onChange={(v) => {
                  const updated = [...formData.experience];
                  updated[i] = { ...updated[i], endDate: v };
                  update({ experience: updated });
                }}
                placeholder="2024"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Achievements (one per line)</label>
              <textarea
                value={exp.bullets.join('\n')}
                onChange={(e) => {
                  const updated = [...formData.experience];
                  updated[i] = { ...updated[i], bullets: e.target.value.split('\n').filter(Boolean) };
                  update({ experience: updated });
                }}
                placeholder="Led migration of legacy system to microservices&#10;Reduced API response times by 40%"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-400 resize-none"
                rows={3}
              />
            </div>
          </div>
        ))}
        <button
          onClick={() => {
            update({
              experience: [
                ...formData.experience,
                { role: '', company: '', startDate: '', endDate: '', current: false, bullets: [''], location: '' },
              ],
            });
          }}
          className="w-full py-2 text-sm text-blue-600 border border-dashed border-blue-300 rounded-lg hover:bg-blue-50 transition"
        >
          + Add Experience
        </button>
      </FormSection>

      {/* Education */}
      <FormSection title="Education" icon="🎓">
        {formData.education.map((edu, i) => (
          <div key={i} className="p-3 bg-gray-50 rounded-lg space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-gray-500">#{i + 1}</span>
              <button
                onClick={() => {
                  const updated = formData.education.filter((_, j) => j !== i);
                  update({ education: updated });
                }}
                className="text-xs text-red-400 hover:text-red-600"
              >
                Remove
              </button>
            </div>
            <InputField
              label="Degree"
              value={edu.degree}
              onChange={(v) => {
                const updated = [...formData.education];
                updated[i] = { ...updated[i], degree: v };
                update({ education: updated });
              }}
              placeholder="B.Sc. Computer Science"
            />
            <InputField
              label="School"
              value={edu.school}
              onChange={(v) => {
                const updated = [...formData.education];
                updated[i] = { ...updated[i], school: v };
                update({ education: updated });
              }}
              placeholder="University Name"
            />
            <div className="grid grid-cols-2 gap-2">
              <InputField
                label="Year"
                value={edu.year}
                onChange={(v) => {
                  const updated = [...formData.education];
                  updated[i] = { ...updated[i], year: v };
                  update({ education: updated });
                }}
                placeholder="2016 – 2020"
              />
              <InputField
                label="Honors / GPA"
                value={edu.honors || ''}
                onChange={(v) => {
                  const updated = [...formData.education];
                  updated[i] = { ...updated[i], honors: v };
                  update({ education: updated });
                }}
                placeholder="Magna Cum Laude"
              />
            </div>
          </div>
        ))}
        <button
          onClick={() => {
            update({
              education: [
                ...formData.education,
                { degree: '', school: '', year: '', honors: '' },
              ],
            });
          }}
          className="w-full py-2 text-sm text-blue-600 border border-dashed border-blue-300 rounded-lg hover:bg-blue-50 transition"
        >
          + Add Education
        </button>
      </FormSection>

      {/* Skills */}
      <FormSection title="Skills" icon="⚡">
        <div>
          <label className="text-xs font-medium text-gray-500 mb-1 block">Skills (comma-separated)</label>
          <textarea
            value={formData.skills.map((s) => s.skills.map((sk) => sk.name).join(', ')).join('\n')}
            onChange={(e) => {
              const lines = e.target.value.split('\n');
              const skills = lines.map((line) => ({
                title: '',
                skills: line.split(',').map((name) => ({ name: name.trim(), level: undefined as 1 | 2 | 3 | 4 | 5 | undefined })).filter((s) => s.name),
              }));
              update({ skills });
            }}
            placeholder="JavaScript, Python, React, Node.js, PostgreSQL"
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-400 resize-none"
            rows={3}
          />
        </div>
      </FormSection>

      {/* Languages */}
      <FormSection title="Languages" icon="🌐">
        {formData.languages.map((lang, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input
              value={lang.name}
              onChange={(e) => {
                const updated = [...formData.languages];
                updated[i] = { ...updated[i], name: e.target.value };
                update({ languages: updated });
              }}
              placeholder="Language"
              className="flex-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg"
            />
            <select
              value={lang.proficiency}
              onChange={(e) => {
                const updated = [...formData.languages];
                updated[i] = { ...updated[i], proficiency: e.target.value as CVFormData['languages'][0]['proficiency'] };
                update({ languages: updated });
              }}
              className="px-2 py-1.5 text-sm border border-gray-200 rounded-lg"
            >
              <option>Native</option>
              <option>Fluent</option>
              <option>Advanced</option>
              <option>Intermediate</option>
              <option>Basic</option>
            </select>
            <button
              onClick={() => {
                const updated = formData.languages.filter((_, j) => j !== i);
                update({ languages: updated });
              }}
              className="text-red-400 hover:text-red-600 p-1"
            >
              ×
            </button>
          </div>
        ))}
        <button
          onClick={() =>
            update({
              languages: [...formData.languages, { name: '', proficiency: 'Intermediate' }],
            })
          }
          className="w-full py-2 text-sm text-blue-600 border border-dashed border-blue-300 rounded-lg hover:bg-blue-50 transition"
        >
          + Add Language
        </button>
      </FormSection>

      {/* Generate Button */}
      <button
        onClick={() => {
          const store = useCVStore.getState();
          generateCVFromFormData(store.formData);
        }}
        className="w-full py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition shadow-sm"
      >
        🚀 Generate CV from Form Data
      </button>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════
//  Helper: Build a single component
// ══════════════════════════════════════════════════════════════
function buildComponent(
  type: CVComponent['type'],
  style: Record<string, unknown>,
  content: Record<string, unknown>,
  children?: string[],
): CVComponent {
  return {
    id: generateId('comp'),
    type,
    position: { x: 0, y: 0 },
    size: { width: '100%', height: 'auto' },
    style: style as Record<string, unknown>,
    content,
    children: children || [],
  };
}

// ══════════════════════════════════════════════════════════════
//  Helper: Build a column container with children
// ══════════════════════════════════════════════════════════════
function buildColumns(
  gap: number,
  count: 2 | 3,
  ...childGroups: CVComponent[][]
): { parent: CVComponent; children: CVComponent[]; childMap: Record<string, CVComponent> } {
  const widths = count === 2 ? ['32%', '68%'] : ['33%', '33%', '33%'];
  const columnIds: string[] = [];
  const childMap: Record<string, CVComponent> = {};

  for (let i = 0; i < count; i++) {
    const colId = generateId('comp');
    columnIds.push(colId);
    const colChildIds: string[] = [];
    for (const child of childGroups[i] || []) {
      colChildIds.push(child.id);
      childMap[child.id] = child;
    }
    childMap[colId] = buildComponent(
      'column',
      { width: widths[i] },
      {},
      colChildIds,
    );
  }

  const parent = buildComponent(
    'columns',
    { marginTop: 0, marginBottom: 0 },
    { gap, count },
    columnIds,
  );

  return { parent, children: Object.values(childMap), childMap };
}

// ══════════════════════════════════════════════════════════════
//  Helper: Build a row container with children
// ══════════════════════════════════════════════════════════════
function buildRow(
  gap: number,
  rowChildren: CVComponent[],
  alignItems = 'flex-start',
  justifyContent = 'flex-start',
): { parent: CVComponent; children: CVComponent[]; childMap: Record<string, CVComponent> } {
  const childIds: string[] = [];
  const childMap: Record<string, CVComponent> = {};
  for (const child of rowChildren) {
    childIds.push(child.id);
    childMap[child.id] = child;
  }

  const parent = buildComponent(
    'row',
    { marginTop: 0, marginBottom: 0 },
    { gap, alignItems, justifyContent },
    childIds,
  );

  return { parent, children: Object.values(childMap), childMap };
}

// ══════════════════════════════════════════════════════════════
//  Helper: Build a section header component
// ══════════════════════════════════════════════════════════════
function buildSection(title: string, marginTop = 16, marginBottom = 6): CVComponent {
  return buildComponent(
    'section',
    { marginTop, marginBottom, fontSize: 13, fontWeight: 700 },
    { title },
  );
}

// ══════════════════════════════════════════════════════════════
//  Generate canvas components from form data — ALWAYS in columns
// ══════════════════════════════════════════════════════════════
export function generateCVFromFormData(data: CVFormData) {
  const store = useCVStore.getState();

  // Check if form data is actually empty
  const hasHeader = data.header.name || data.header.title || data.header.email || data.header.phone || data.header.location || data.header.linkedin || data.header.website;
  const hasSummary = data.summary && data.summary.trim().length > 0;
  const hasExperience = data.experience.length > 0;
  const hasEducation = data.education.length > 0;
  const hasSkills = data.skills.length > 0;
  const hasProjects = data.projects.length > 0;
  const hasCertifications = data.certifications.length > 0;
  const hasLanguages = data.languages.length > 0;
  const hasReferences = data.references.length > 0;

  const hasAnyData = hasHeader || hasSummary || hasExperience || hasEducation || hasSkills || hasProjects || hasCertifications || hasLanguages || hasReferences;

  if (!hasAnyData) {
    alert('Please fill in some CV data in the form first before generating.');
    return;
  }

  // Clear existing canvas
  store.clearCanvas();

  const newComponents: Record<string, CVComponent> = {};
  const newOrder: string[] = [];

  const collect = (comps: CVComponent[]) => {
    for (const c of comps) {
      newComponents[c.id] = c;
    }
  };

  // ═════════════════════════════════════════════════════════════
  //  LEFT COLUMN — Sidebar: Header, Skills, Languages, Certs
  // ═════════════════════════════════════════════════════════════
  const leftColumnChildren: CVComponent[] = [];

  // Header
  if (hasHeader) {
    leftColumnChildren.push(
      buildComponent('header', { marginBottom: 16 }, data.header),
    );
  }

  // Skills — split into 2 columns if 4+ groups, otherwise single column
  if (hasSkills) {
    leftColumnChildren.push(buildSection('Skills', 16, 8));
    if (data.skills.length >= 4) {
      // Split into 2 columns inside the sidebar
      const mid = Math.ceil(data.skills.length / 2);
      const col1 = data.skills.slice(0, mid).map((sg) =>
        buildComponent('skill-list', { marginBottom: 8, fontSize: 11 }, { ...sg }),
      );
      const col2 = data.skills.slice(mid).map((sg) =>
        buildComponent('skill-list', { marginBottom: 8, fontSize: 11 }, { ...sg }),
      );
      const { parent, children, childMap } = buildColumns(12, 2, col1, col2);
      leftColumnChildren.push(parent);
      collect(children);
      Object.assign(newComponents, childMap);
    } else {
      for (const sg of data.skills) {
        leftColumnChildren.push(
          buildComponent('skill-list', { marginBottom: 8, fontSize: 11 }, { ...sg }),
        );
      }
    }
  }

  // Languages
  if (hasLanguages) {
    leftColumnChildren.push(buildSection('Languages', 16, 6));
    for (const lang of data.languages) {
      leftColumnChildren.push(
        buildComponent('language-item', { marginBottom: 4, fontSize: 12 }, { ...lang }),
      );
    }
  }

  // Certifications
  if (hasCertifications) {
    leftColumnChildren.push(buildSection('Certifications', 16, 6));
    for (const cert of data.certifications) {
      leftColumnChildren.push(
        buildComponent('certification-item', { marginBottom: 6, fontSize: 12 }, { ...cert }),
      );
    }
  }

  // ═════════════════════════════════════════════════════════════
  //  RIGHT COLUMN — Main: Summary, Experience, Education, Projects
  // ═════════════════════════════════════════════════════════════
  const rightColumnChildren: CVComponent[] = [];

  // Summary
  if (hasSummary) {
    rightColumnChildren.push(buildSection('Professional Summary', 0, 6));
    rightColumnChildren.push(
      buildComponent('text', { marginBottom: 12, fontSize: 13, lineHeight: 1.6 }, { text: data.summary, variant: 'body' }),
    );
  }

  // Experience
  if (hasExperience) {
    rightColumnChildren.push(buildSection('Work Experience', 16, 8));
    // Use 2-column layout for experience if 4+ entries
    if (data.experience.length >= 4) {
      const mid = Math.ceil(data.experience.length / 2);
      const col1 = data.experience.slice(0, mid).map((exp) =>
        buildComponent('experience-item', { marginBottom: 10, fontSize: 12 }, { ...exp }),
      );
      const col2 = data.experience.slice(mid).map((exp) =>
        buildComponent('experience-item', { marginBottom: 10, fontSize: 12 }, { ...exp }),
      );
      const { parent, children, childMap } = buildColumns(16, 2, col1, col2);
      rightColumnChildren.push(parent);
      collect(children);
      Object.assign(newComponents, childMap);
    } else {
      for (const exp of data.experience) {
        rightColumnChildren.push(
          buildComponent('experience-item', { marginBottom: 10, fontSize: 12 }, { ...exp }),
        );
      }
    }
  }

  // Education
  if (hasEducation) {
    rightColumnChildren.push(buildSection('Education', 16, 8));
    // Use 2-column layout for education if 3+ entries
    if (data.education.length >= 3) {
      const mid = Math.ceil(data.education.length / 2);
      const col1 = data.education.slice(0, mid).map((edu) =>
        buildComponent('education-item', { marginBottom: 8, fontSize: 12 }, { ...edu }),
      );
      const col2 = data.education.slice(mid).map((edu) =>
        buildComponent('education-item', { marginBottom: 8, fontSize: 12 }, { ...edu }),
      );
      const { parent, children, childMap } = buildColumns(16, 2, col1, col2);
      rightColumnChildren.push(parent);
      collect(children);
      Object.assign(newComponents, childMap);
    } else {
      for (const edu of data.education) {
        rightColumnChildren.push(
          buildComponent('education-item', { marginBottom: 8, fontSize: 12 }, { ...edu }),
        );
      }
    }
  }

  // Projects
  if (hasProjects) {
    rightColumnChildren.push(buildSection('Projects', 16, 8));
    // Use 2-column layout for projects if 4+ entries
    if (data.projects.length >= 4) {
      const mid = Math.ceil(data.projects.length / 2);
      const col1 = data.projects.slice(0, mid).map((proj) =>
        buildComponent('project-item', { marginBottom: 8, fontSize: 12 }, { ...proj }),
      );
      const col2 = data.projects.slice(mid).map((proj) =>
        buildComponent('project-item', { marginBottom: 8, fontSize: 12 }, { ...proj }),
      );
      const { parent, children, childMap } = buildColumns(16, 2, col1, col2);
      rightColumnChildren.push(parent);
      collect(children);
      Object.assign(newComponents, childMap);
    } else {
      for (const proj of data.projects) {
        rightColumnChildren.push(
          buildComponent('project-item', { marginBottom: 8, fontSize: 12 }, { ...proj }),
        );
      }
    }
  }

  // References
  if (hasReferences) {
    rightColumnChildren.push(buildSection('References', 16, 6));
    for (const ref of data.references) {
      rightColumnChildren.push(
        buildComponent('reference-item', { marginBottom: 6, fontSize: 12 }, { ...ref }),
      );
    }
  }

  // ═════════════════════════════════════════════════════════════
  //  WRAP in main 2-column container
  // ═════════════════════════════════════════════════════════════
  const { parent: mainColumns, children: mainColChildren, childMap: mainChildMap } = buildColumns(
    20,
    2,
    leftColumnChildren,
    rightColumnChildren,
  );

  collect(mainColChildren);
  Object.assign(newComponents, mainChildMap);

  // Only the main columns container is top-level
  newOrder.push(mainColumns.id);
  newComponents[mainColumns.id] = mainColumns;

  // Apply to store
  store.applyStateUpdate({
    components: newComponents,
    componentOrder: newOrder,
  });
}

// ─── Reusable Form Helpers ───
const FormSection: React.FC<{
  title: string;
  icon: string;
  children: React.ReactNode;
}> = ({ title, icon, children }) => (
  <div className="space-y-3">
    <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
      <span>{icon}</span> {title}
    </h4>
    {children}
  </div>
);

const InputField: React.FC<{
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}> = ({ label, value, onChange, placeholder }) => (
  <div>
    {label && <label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label>}
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-400"
    />
  </div>
);
