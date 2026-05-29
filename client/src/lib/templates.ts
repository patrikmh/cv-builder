/**
 * Built-in CV templates — pre-designed layouts with components, themes, and sample content.
 * Design philosophy: EVERY component lives inside a container (columns or row).
 * The only top-level element is a single root container.
 * Components inside column children are actual CV components (skill-list, experience-item, etc.),
 * not nested column wrappers. This makes them draggable and swappable between columns.
 */
import {
  CVTemplate,
  CVTheme,
  CVProjectState,
  CVComponent,
  DEFAULT_CANVAS,
  DEFAULT_FORM_DATA,
} from '../types/cv-state';

let _tc = 0;
function tid(prefix = 'comp'): string {
  _tc += 1;
  return `${prefix}-${Date.now()}-${_tc}`;
}

function makeState(theme: CVTheme, components: CVComponent[], order: string[]): CVProjectState {
  const compMap: Record<string, CVComponent> = {};
  for (const c of components) compMap[c.id] = c;
  return {
    id: tid('project'), name: 'Untitled CV', version: 1,
    canvas: { ...DEFAULT_CANVAS }, theme,
    components: compMap, componentOrder: order,
    groups: {}, pages: [{ pageNumber: 1, componentIds: order }],
    formData: { ...DEFAULT_FORM_DATA },
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
}

// ─── Theme Presets ───
const THEMES: Record<string, CVTheme> = {
  'professional-blue': {
    id: 'professional-blue', name: 'Professional Blue',
    primaryColor: '#2563eb', secondaryColor: '#64748b', headingColor: '#1e293b',
    bodyColor: '#475569', accentColor: '#0ea5e9',
    fontFamily: 'Inter, system-ui, sans-serif', headingFont: 'Inter, system-ui, sans-serif',
    fontSize: 14, lineHeight: 1.5,
    margins: { top: 24, right: 24, bottom: 24, left: 24 },
    sectionDividerColor: '#2563eb', borderColor: '#e2e8f0', linkColor: '#2563eb',
  },
  'modern-dark': {
    id: 'modern-dark', name: 'Modern Dark',
    primaryColor: '#f59e0b', secondaryColor: '#9ca3af', headingColor: '#f9fafb',
    bodyColor: '#d1d5db', accentColor: '#fbbf24',
    fontFamily: 'Helvetica Neue, Arial, sans-serif', headingFont: 'Helvetica Neue, Arial, sans-serif',
    fontSize: 13, lineHeight: 1.6,
    margins: { top: 24, right: 28, bottom: 24, left: 28 },
    backgroundColor: '#111827', headerTextColor: '#111827',
    headerBackgroundColor: '#f59e0b', sectionDividerColor: '#f59e0b',
    borderColor: '#374151', linkColor: '#fbbf24',
  },
  'elegant-serif': {
    id: 'elegant-serif', name: 'Elegant Serif',
    primaryColor: '#7c3aed', secondaryColor: '#a78bfa', headingColor: '#1e1b4b',
    bodyColor: '#4c1d95', accentColor: '#8b5cf6',
    fontFamily: 'Georgia, Cambria, serif', headingFont: 'Georgia, Cambria, serif',
    fontSize: 14, lineHeight: 1.65,
    margins: { top: 32, right: 32, bottom: 32, left: 32 },
    sectionDividerColor: '#7c3aed', borderColor: '#e9d5ff', linkColor: '#7c3aed',
  },
  'minimal-clean': {
    id: 'minimal-clean', name: 'Minimal Clean',
    primaryColor: '#0f172a', secondaryColor: '#94a3b8', headingColor: '#0f172a',
    bodyColor: '#475569', accentColor: '#334155',
    fontFamily: 'Inter, system-ui, sans-serif', headingFont: 'Inter, system-ui, sans-serif',
    fontSize: 13, lineHeight: 1.55,
    margins: { top: 28, right: 36, bottom: 28, left: 36 },
    sectionDividerColor: '#e2e8f0', borderColor: '#cbd5e1', linkColor: '#0f172a',
  },
  'creative-sidebar': {
    id: 'creative-sidebar', name: 'Creative Sidebar',
    primaryColor: '#059669', secondaryColor: '#6ee7b7', headingColor: '#f0fdf4',
    bodyColor: '#d1fae5', accentColor: '#34d399',
    fontFamily: 'Inter, system-ui, sans-serif', headingFont: 'Inter, system-ui, sans-serif',
    fontSize: 13, lineHeight: 1.5,
    margins: { top: 0, right: 24, bottom: 0, left: 0 },
    sidebarColor: '#065f46', sidebarWidth: '35%',
    sectionDividerColor: '#059669', backgroundColor: '#ffffff',
    borderColor: '#059669', linkColor: '#34d399',
  },
  'tech-navy': {
    id: 'tech-navy', name: 'Tech Navy',
    primaryColor: '#0ea5e9', secondaryColor: '#94a3b8', headingColor: '#0f172a',
    bodyColor: '#475569', accentColor: '#0ea5e9',
    fontFamily: 'Inter, system-ui, sans-serif', headingFont: 'Inter, system-ui, sans-serif',
    fontSize: 13, lineHeight: 1.55,
    margins: { top: 24, right: 24, bottom: 24, left: 24 },
    sectionDividerColor: '#0ea5e9', borderColor: '#e2e8f0', linkColor: '#0ea5e9',
    headerBackgroundColor: '#0f172a', headerTextColor: '#f8fafc',
  },
  'warm-terracotta': {
    id: 'warm-terracotta', name: 'Warm Terracotta',
    primaryColor: '#c2410c', secondaryColor: '#fb923c', headingColor: '#7c2d12',
    bodyColor: '#9a3412', accentColor: '#ea580c',
    fontFamily: 'Inter, system-ui, sans-serif', headingFont: 'Georgia, Cambria, serif',
    fontSize: 14, lineHeight: 1.6,
    margins: { top: 28, right: 28, bottom: 28, left: 28 },
    sectionDividerColor: '#c2410c', borderColor: '#fed7aa', linkColor: '#c2410c',
  },
  'executive-charcoal': {
    id: 'executive-charcoal', name: 'Executive Charcoal',
    primaryColor: '#1e293b', secondaryColor: '#64748b', headingColor: '#0f172a',
    bodyColor: '#334155', accentColor: '#475569',
    fontFamily: 'Inter, system-ui, sans-serif', headingFont: 'Inter, system-ui, sans-serif',
    fontSize: 13, lineHeight: 1.5,
    margins: { top: 32, right: 32, bottom: 32, left: 32 },
    sectionDividerColor: '#1e293b', borderColor: '#e2e8f0', linkColor: '#1e293b',
    headerBackgroundColor: '#1e293b', headerTextColor: '#f8fafc',
  },
};

// Helper: create component
function comp(
  type: CVComponent['type'],
  style: Record<string, unknown>,
  content: Record<string, unknown>,
  children?: string[],
): CVComponent {
  return {
    id: tid(), type,
    position: { x: 0, y: 0 },
    size: { width: '100%', height: 'auto' },
    style, content, children: children || [],
  };
}

// Helper: create columns container with column children.
// The children arrays contain ACTUAL CV COMPONENTS (skill-list, experience-item, etc.)
// that go directly inside each column. No extra column wrappers.
function makeColumns(
  gap: number,
  count: number,
  leftChildren: CVComponent[],
  rightChildren: CVComponent[],
  thirdChildren?: CVComponent[],
  widths?: string[],
): { parent: CVComponent; children: CVComponent[]; childMap: Record<string, CVComponent> } {
  const columnIds: string[] = [];
  const childMap: Record<string, CVComponent> = {};

  const defaultWidths = count === 2 ? ['50%', '50%'] : count === 3 ? ['33%', '33%', '33%'] : ['50%', '50%'];
  const colWidths = widths && widths.length === count ? widths : defaultWidths;
  const allChildGroups = [leftChildren, rightChildren, thirdChildren || []];

  for (let i = 0; i < count; i++) {
    const colId = tid();
    columnIds.push(colId);
    const colChildren: string[] = [];
    for (const child of allChildGroups[i]) {
      colChildren.push(child.id);
      childMap[child.id] = child;
    }
    childMap[colId] = {
      id: colId, type: 'column',
      position: { x: 0, y: 0 },
      size: { width: colWidths[i], height: 'auto' },
      style: {},
      content: {},
      children: colChildren,
    };
  }

  const parent: CVComponent = {
    id: tid(), type: 'columns',
    position: { x: 0, y: 0 },
    size: { width: '100%', height: 'auto' },
    style: {},
    content: { gap, count } as Record<string, unknown>,
    children: columnIds,
  };

  return { parent, children: Object.values(childMap), childMap };
}

// Helper: create row container with children.
// Children are ACTUAL CV COMPONENTS placed side-by-side horizontally.
function makeRow(
  gap: number,
  alignItems: string,
  justifyContent: string,
  rowChildren: CVComponent[],
): { parent: CVComponent; children: CVComponent[]; childMap: Record<string, CVComponent> } {
  const childIds: string[] = [];
  const childMap: Record<string, CVComponent> = {};

  for (const child of rowChildren) {
    childIds.push(child.id);
    childMap[child.id] = child;
  }

  const parent: CVComponent = {
    id: tid(), type: 'row',
    position: { x: 0, y: 0 },
    size: { width: '100%', height: 'auto' },
    style: {},
    content: { gap, alignItems, justifyContent } as Record<string, unknown>,
    children: childIds,
  };

  return { parent, children: Object.values(childMap), childMap };
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 1: Professional
//  Root row (vertical stack) with header, summary, then 2-col rows
//  Components inside columns are actual CV components — no wrappers
// ══════════════════════════════════════════════════════════════
function professionalTemplate(): CVProjectState {
  const t = THEMES['professional-blue'];

  const header = comp('header', { marginBottom: 20, color: t.headingColor, paddingBottom: 16, borderBottom: `2px solid ${t.primaryColor}` }, {
    name: 'Alexandra Chen', title: 'Senior Product Manager',
    contact: { email: 'alex.chen@email.com', phone: '+1 (555) 234-5678', linkedin: 'linkedin.com/in/alexchen', location: 'San Francisco, CA' },
  });

  const summary = comp('text', { marginBottom: 18, color: t.bodyColor, lineHeight: 1.65, fontSize: 13 }, {
    text: 'Results-driven Product Manager with 8+ years of experience leading cross-functional teams to deliver innovative SaaS products. Proven track record of increasing revenue by 40% through data-driven strategy and customer-centric design.',
  });

  // Row 1: Skills (left) + Experience (right) — components go DIRECTLY into columns
  const skillTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Skills' });
  const s1 = comp('skill-list', { marginBottom: 10 }, { title: 'Product', skills: [{ name: 'Strategy', level: 5 }, { name: 'Roadmapping', level: 5 }, { name: 'A/B Testing', level: 4 }] });
  const s2 = comp('skill-list', { marginBottom: 10 }, { title: 'Data', skills: [{ name: 'SQL', level: 4 }, { name: 'Python', level: 3 }, { name: 'Analytics', level: 5 }] });
  const s3 = comp('skill-list', { marginBottom: 10 }, { title: 'Design', skills: [{ name: 'UX Design', level: 4 }, { name: 'Figma', level: 5 }, { name: 'User Research', level: 4 }] });

  const expTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Professional Experience' });
  const e1 = comp('experience-item', { marginBottom: 14, fontSize: 12 }, {
    role: 'Senior Product Manager', company: 'TechCorp Inc.',
    startDate: '2020', endDate: 'Present', current: true, location: 'San Francisco, CA',
    bullets: ['Led a team of 12 engineers to launch AI-powered analytics platform, achieving $2.4M ARR in first year', 'Defined product roadmap for enterprise SaaS suite, increasing user engagement by 65%'],
  });
  const e2 = comp('experience-item', { marginBottom: 14, fontSize: 12 }, {
    role: 'Product Manager', company: 'InnovateLab',
    startDate: '2017', endDate: '2020', current: false, location: 'New York, NY',
    bullets: ['Managed mobile payment solution with 500K+ users', 'Increased conversion rates by 45% through A/B testing and UX optimization'],
  });
  const row1 = makeColumns(24, 2, [skillTitle, s1, s2, s3], [expTitle, e1, e2], [], ['40%', '60%']);

  // Row 2: Education (left) + Projects (right)
  const eduTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Education' });
  const d1 = comp('education-item', { marginBottom: 8 }, { degree: 'MBA, Technology Management', school: 'Stanford University', year: '2017', honors: 'Dean\'s List' });
  const d2 = comp('education-item', { marginBottom: 8 }, { degree: 'B.S. Computer Science', school: 'UC Berkeley', year: '2013', honors: 'Magna Cum Laude' });

  const projTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Projects' });
  const p1 = comp('project-item', { marginBottom: 8, fontSize: 12 }, { name: 'AI Analytics Platform', description: 'Real-time ML dashboard for enterprise SaaS.', technologies: ['React', 'Python', 'TensorFlow'] });
  const p2 = comp('project-item', { marginBottom: 8, fontSize: 12 }, { name: 'Mobile Payment SDK', description: 'Cross-platform payment integration library.', technologies: ['Swift', 'Kotlin', 'Stripe'] });
  const p3 = comp('project-item', { marginBottom: 8, fontSize: 12 }, { name: 'Design System', description: 'Component library used by 40+ designers.', technologies: ['Figma', 'Storybook', 'React'] });
  const row2 = makeColumns(24, 2, [eduTitle, d1, d2], [projTitle, p1, p2, p3], [], ['40%', '60%']);

  // Row 3: Languages (left) + Certifications (right)
  const langTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Languages' });
  const l1 = comp('language-item', { marginBottom: 4 }, { name: 'English', proficiency: 'Native' });
  const l2 = comp('language-item', { marginBottom: 4 }, { name: 'Mandarin', proficiency: 'Fluent' });

  const certTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Certifications' });
  const c1 = comp('certification-item', { marginBottom: 6 }, { name: 'Certified ScrumMaster (CSM)', issuer: 'Scrum Alliance', year: '2021' });
  const c2 = comp('certification-item', { marginBottom: 6 }, { name: 'Product Analytics Certificate', issuer: 'Mixpanel', year: '2022' });
  const row3 = makeColumns(24, 2, [langTitle, l1, l2], [certTitle, c1, c2], [], ['40%', '60%']);

  // Root: row stacking everything vertically
  const root = makeRow(0, 'stretch', 'flex-start', [header, summary, row1.parent, row2.parent, row3.parent]);

  const allComps = [
    header, summary,
    row1.parent, ...row1.children,
    row2.parent, ...row2.children,
    row3.parent, ...row3.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 2: Modern Dark
// ══════════════════════════════════════════════════════════════
function modernDarkTemplate(): CVProjectState {
  const t = THEMES['modern-dark'];

  const header = comp('header', { marginBottom: 20, color: '#111827', backgroundColor: t.primaryColor, paddingTop: 16, paddingRight: 16, paddingBottom: 16, paddingLeft: 16, borderRadius: 0 }, {
    name: 'Marcus Rivera', title: 'Full-Stack Developer & Cloud Architect',
    contact: { email: 'marcus@devmail.io', phone: '+46 70 123 4567', linkedin: 'github.com/mrivera', location: 'Stockholm, Sweden' },
  });

  const summary = comp('text', { marginBottom: 18, color: t.bodyColor, lineHeight: 1.65, fontSize: 13 }, {
    text: 'Passionate full-stack developer with 6+ years building scalable cloud-native applications. Open-source contributor and Kubernetes enthusiast.',
  });

  // Skills in a horizontal row
  const skillTitle = comp('section', { marginTop: 0, marginBottom: 10, color: '#fbbf24', fontSize: 13, fontWeight: 700 }, { title: 'Technical Skills' });
  const sk1 = comp('skill-list', { marginBottom: 8 }, { title: 'Backend', skills: [{ name: 'Go', level: 5 }, { name: 'TypeScript', level: 4 }, { name: 'Python', level: 4 }] });
  const sk2 = comp('skill-list', { marginBottom: 8 }, { title: 'Frontend', skills: [{ name: 'React', level: 5 }, { name: 'Next.js', level: 4 }, { name: 'Tailwind', level: 4 }] });
  const sk3 = comp('skill-list', { marginBottom: 8 }, { title: 'DevOps', skills: [{ name: 'Kubernetes', level: 4 }, { name: 'AWS', level: 4 }, { name: 'Terraform', level: 3 }] });
  const skillRow = makeRow(20, 'stretch', 'flex-start', [skillTitle, sk1, sk2, sk3]);

  // Experience 2-col
  const expTitle = comp('section', { marginTop: 0, marginBottom: 10, color: '#fbbf24', fontSize: 13, fontWeight: 700 }, { title: 'Experience' });
  const ex1 = comp('experience-item', { marginBottom: 12, color: t.bodyColor, fontSize: 12 }, {
    role: 'Senior Backend Engineer', company: 'Spotify',
    startDate: '2022', endDate: 'Present', current: true, location: 'Stockholm',
    bullets: ['Architected event-driven microservices handling 2M+ events/sec', 'Reduced infrastructure costs by 35% through Kubernetes optimization'],
  });
  const ex2 = comp('experience-item', { marginBottom: 12, color: t.bodyColor, fontSize: 12 }, {
    role: 'Full-Stack Developer', company: 'Klarna',
    startDate: '2019', endDate: '2022', current: false, location: 'Stockholm',
    bullets: ['Built React/TypeScript payment flows processing $500M+ annually', 'Implemented CI/CD reducing deployment time to 8 minutes'],
  });
  const expGrid = makeColumns(16, 2, [ex1], [ex2], [], ['50%', '50%']);

  // Projects 2-col
  const projTitle = comp('section', { marginTop: 0, marginBottom: 10, color: '#fbbf24', fontSize: 13, fontWeight: 700 }, { title: 'Projects' });
  const pr1 = comp('project-item', { marginBottom: 8, color: t.bodyColor, fontSize: 12 }, { name: 'CloudDeploy CLI', description: 'Open-source CLI for multi-cloud deployments. 2.4K stars.', technologies: ['Go', 'AWS SDK', 'Terraform'] });
  const pr2 = comp('project-item', { marginBottom: 8, color: t.bodyColor, fontSize: 12 }, { name: 'KubeWatch', description: 'Kubernetes monitoring dashboard with real-time alerts.', technologies: ['React', 'Go', 'Prometheus'] });
  const projGrid = makeColumns(16, 2, [pr1], [pr2], [], ['50%', '50%']);

  // Education
  const eduTitle = comp('section', { marginTop: 0, marginBottom: 10, color: '#fbbf24', fontSize: 13, fontWeight: 700 }, { title: 'Education' });
  const ed1 = comp('education-item', { marginBottom: 8, color: t.bodyColor }, { degree: 'MSc Computer Science', school: 'KTH Royal Institute', year: '2018', honors: 'Distinction' });

  const root = makeRow(0, 'stretch', 'flex-start', [header, summary, skillRow.parent, expTitle, expGrid.parent, projTitle, projGrid.parent, eduTitle, ed1]);

  const allComps = [
    header, summary,
    skillRow.parent, ...skillRow.children,
    expGrid.parent, ...expGrid.children,
    projGrid.parent, ...projGrid.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 3: Elegant Serif
// ══════════════════════════════════════════════════════════════
function elegantSerifTemplate(): CVProjectState {
  const t = THEMES['elegant-serif'];

  const header = comp('header', { marginBottom: 20, textAlign: 'center', color: t.headingColor }, {
    name: 'Dr. Eleanor Whitfield', title: 'Research Scientist — Computational Neuroscience',
    contact: { email: 'e.whitfield@university.edu', phone: '+44 20 7946 0958', location: 'London, United Kingdom', website: 'ewhitfield.academia.edu' },
  });

  const summary = comp('text', { marginBottom: 18, color: t.bodyColor, lineHeight: 1.65, fontStyle: 'italic', fontSize: 13, textAlign: 'center' }, {
    text: 'Dedicated research scientist with 12 years of experience in computational neuroscience and machine learning. Published 30+ peer-reviewed papers in Nature, Science, and Neuron.',
  });

  // Skills 2-col
  const skillTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Technical Skills' });
  const sk1 = comp('skill-list', { marginBottom: 10 }, { title: 'Programming', skills: [{ name: 'Python / PyTorch', level: 5 }, { name: 'MATLAB', level: 4 }, { name: 'R', level: 3 }] });
  const sk2 = comp('skill-list', { marginBottom: 10 }, { title: 'Research', skills: [{ name: 'fMRI Analysis', level: 5 }, { name: 'Statistical Modeling', level: 5 }, { name: 'LaTeX', level: 4 }] });
  const skillGrid = makeColumns(20, 2, [sk1], [sk2], [], ['50%', '50%']);

  // Research 1-col
  const resTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Research Experience' });
  const r1 = comp('experience-item', { marginBottom: 14, color: t.bodyColor, fontSize: 12 }, {
    role: 'Principal Investigator', company: 'UCL — NeuroAI Lab',
    startDate: '2018', endDate: 'Present', current: true, location: 'London',
    bullets: ['Lead a team of 8 PhD researchers developing brain-inspired architectures', 'Secured £2.1M in research grants from EPSRC and Wellcome Trust', 'Published 15 papers on spiking neural networks and cortical models'],
  });

  // Publications 2-col
  const pubTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Selected Publications' });
  const pb1 = comp('text', { marginBottom: 8, color: t.bodyColor, fontSize: 12, lineHeight: 1.6 }, {
    text: 'Whitfield, E. et al. (2024). "Cortical Column Dynamics in Spiking Transformers." Nature Neuroscience, 27(3), pp. 412–425.',
  });
  const pb2 = comp('text', { marginBottom: 8, color: t.bodyColor, fontSize: 12, lineHeight: 1.6 }, {
    text: 'Whitfield, E. & Chen, R. (2023). "Neuroplasticity-Inspired Learning Rates for Deep Networks." Science, 381(6657), pp. 891–897.',
  });
  const pubGrid = makeColumns(16, 2, [pb1], [pb2], [], ['50%', '50%']);

  // Education 2-col
  const eduTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Education' });
  const d1 = comp('education-item', { marginBottom: 8, color: t.bodyColor }, { degree: 'Ph.D. Computational Neuroscience', school: 'University of Cambridge', year: '2014', honors: 'Summa Cum Laude' });
  const d2 = comp('education-item', { marginBottom: 8, color: t.bodyColor }, { degree: 'MSc Artificial Intelligence', school: 'Imperial College London', year: '2010', honors: 'Distinction' });
  const eduGrid = makeColumns(16, 2, [d1], [d2], [], ['50%', '50%']);

  // Languages 2-col
  const langTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.primaryColor, fontSize: 13, fontWeight: 700 }, { title: 'Languages' });
  const l1 = comp('language-item', { marginBottom: 4, color: t.bodyColor }, { name: 'English', proficiency: 'Native' });
  const l2 = comp('language-item', { marginBottom: 4, color: t.bodyColor }, { name: 'French', proficiency: 'Fluent' });
  const langGrid = makeColumns(16, 2, [l1], [l2], [], ['50%', '50%']);

  const root = makeRow(0, 'stretch', 'flex-start', [header, summary, skillTitle, skillGrid.parent, resTitle, r1, pubTitle, pubGrid.parent, eduTitle, eduGrid.parent, langTitle, langGrid.parent]);

  const allComps = [
    header, summary,
    skillGrid.parent, ...skillGrid.children,
    pubGrid.parent, ...pubGrid.children,
    eduGrid.parent, ...eduGrid.children,
    langGrid.parent, ...langGrid.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 4: Minimal Clean
// ══════════════════════════════════════════════════════════════
function minimalCleanTemplate(): CVProjectState {
  const t = THEMES['minimal-clean'];

  const header = comp('header', { marginBottom: 24, color: t.headingColor }, {
    name: 'Emma Lindström', title: 'UX Designer',
    contact: { email: 'emma@designstudio.se', location: 'Gothenburg, Sweden', linkedin: 'linkedin.com/in/emmalindstrom' },
  });

  const summary = comp('text', { marginBottom: 22, color: t.bodyColor, lineHeight: 1.65, letterSpacing: 0.2, fontSize: 13 }, {
    text: 'UX Designer with a passion for creating intuitive, accessible digital experiences. 5+ years designing products used by millions across fintech and healthcare.',
  });

  // Skills 3-col
  const skillTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.headingColor, fontSize: 13, fontWeight: 700 }, { title: 'Tools' });
  const s1 = comp('skill-list', { marginBottom: 10 }, { title: 'Design', skills: [{ name: 'Figma', level: 5 }, { name: 'Sketch', level: 4 }, { name: 'Prototyping', level: 5 }] });
  const s2 = comp('skill-list', { marginBottom: 10 }, { title: 'Research', skills: [{ name: 'User Research', level: 4 }, { name: 'Usability Testing', level: 4 }, { name: 'Analytics', level: 3 }] });
  const s3 = comp('skill-list', { marginBottom: 10 }, { title: 'Systems', skills: [{ name: 'Design Systems', level: 4 }, { name: 'Storybook', level: 4 }, { name: 'Accessibility', level: 4 }] });
  const skillGrid = makeColumns(20, 3, [s1], [s2], [s3]);

  // Work 1-col
  const workTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.headingColor, fontSize: 13, fontWeight: 700 }, { title: 'Work' });
  const w1 = comp('experience-item', { marginBottom: 16, color: t.bodyColor, fontSize: 12 }, {
    role: 'Senior UX Designer', company: 'Klarna',
    startDate: '2021', endDate: 'Present', current: true, location: 'Stockholm',
    bullets: ['Led redesign of checkout flow, improving conversion by 22%', 'Established design system used by 40+ designers across 5 product teams'],
  });

  // Education 2-col
  const eduTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.headingColor, fontSize: 13, fontWeight: 700 }, { title: 'Education' });
  const d1 = comp('education-item', { marginBottom: 8, color: t.bodyColor }, { degree: 'MFA in Interaction Design', school: 'Umeå Institute of Design', year: '2019' });
  const d2 = comp('education-item', { marginBottom: 8, color: t.bodyColor }, { degree: 'B.A. Graphic Design', school: 'Konstfack', year: '2016' });
  const eduGrid = makeColumns(20, 2, [d1], [d2], [], ['50%', '50%']);

  const root = makeRow(0, 'stretch', 'flex-start', [header, summary, skillTitle, skillGrid.parent, workTitle, w1, eduTitle, eduGrid.parent]);

  const allComps = [
    header, summary,
    skillGrid.parent, ...skillGrid.children,
    eduGrid.parent, ...eduGrid.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 5: Creative Sidebar
// ══════════════════════════════════════════════════════════════
function creativeSidebarTemplate(): CVProjectState {
  const t = THEMES['creative-sidebar'];

  const header = comp('header', { marginBottom: 16, color: '#f0fdf4' }, {
    name: 'Jordan Park', title: 'Creative Director', contact: {},
  });

  // Sidebar column: header + contact + skills + education
  const sideTitle1 = comp('section', { marginTop: 0, marginBottom: 4, color: '#34d399' }, { title: 'Contact' });
  const sideContact = comp('text', { marginBottom: 16, color: '#d1fae5', fontSize: 12 }, {
    text: '📧 jordan@parkcreative.co\n📱 +1 (312) 555-0199\n📍 Chicago, IL\n🌐 parkcreative.co',
  });
  const sideTitle2 = comp('section', { marginTop: 0, marginBottom: 4, color: '#34d399' }, { title: 'Skills' });
  const sideSkills = comp('skill-list', { marginBottom: 12 }, {
    title: '', skills: [{ name: 'Brand Strategy', level: 5 }, { name: 'Art Direction', level: 5 }, { name: 'Motion Design', level: 4 }, { name: 'Typography', level: 5 }, { name: 'Figma', level: 4 }],
  });
  const sideTitle3 = comp('section', { marginTop: 0, marginBottom: 4, color: '#34d399' }, { title: 'Education' });
  const sideEdu = comp('education-item', { marginBottom: 8, color: '#d1fae5', fontSize: 12 }, { degree: 'BFA Graphic Design', school: 'SAIC Chicago', year: '2014' });

  // Main column: summary + experience + projects
  const mainSummary = comp('text', { marginBottom: 20, color: '#e5e7eb', lineHeight: 1.65 }, {
    text: 'Award-winning creative director with 10+ years crafting brand identities and digital experiences for Fortune 500 companies. Led campaigns generating $50M+ in revenue.',
  });
  const mainTitle1 = comp('section', { marginTop: 0, marginBottom: 4, color: '#34d399' }, { title: 'Experience' });
  const m1 = comp('experience-item', { marginBottom: 14, color: '#e5e7eb' }, {
    role: 'Creative Director', company: 'Ogilvy',
    startDate: '2020', endDate: 'Present', current: true, location: 'New York',
    bullets: ['Directed creative strategy for 15+ global brands including Nike and Samsung', 'Grew creative team from 8 to 25, winning 6 Cannes Lions awards'],
  });
  const m2 = comp('experience-item', { marginBottom: 14, color: '#e5e7eb' }, {
    role: 'Senior Art Director', company: 'DDB Worldwide',
    startDate: '2016', endDate: '2020', current: false, location: 'Chicago',
    bullets: ['Conceptualized integrated campaigns across digital, print, and TV', 'Managed $8M annual creative budget with 98% client retention'],
  });
  const mainTitle2 = comp('section', { marginTop: 0, marginBottom: 4, color: '#34d399' }, { title: 'Featured Work' });
  const m3 = comp('project-item', { marginBottom: 8, color: '#e5e7eb' }, {
    name: 'Nike "Beyond Limits" Campaign', description: 'Global brand refresh. 200M+ views, 15% sales increase in Q1.', technologies: ['Branding', 'Motion Design', 'Social Media'],
  });

  // Body: 2 columns (sidebar + main)
  const body = makeColumns(24, 2, [header, sideTitle1, sideContact, sideTitle2, sideSkills, sideTitle3, sideEdu], [mainSummary, mainTitle1, m1, m2, mainTitle2, m3], [], ['35%', '65%']);

  const root = makeRow(0, 'stretch', 'flex-start', [body.parent]);

  const allComps = [
    ...body.children, body.parent,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 6: Tech Portfolio
// ══════════════════════════════════════════════════════════════
function techPortfolioTemplate(): CVProjectState {
  const t = THEMES['tech-navy'];

  const header = comp('header', { marginBottom: 16, backgroundColor: '#0f172a', color: '#f8fafc', paddingTop: 16, paddingRight: 24, paddingBottom: 16, paddingLeft: 24 }, {
    name: 'Aisha Patel', title: 'Software Engineer — AI & ML',
    contact: { email: 'aisha.patel@tech.io', phone: '+1 (555) 987-6543', linkedin: 'linkedin.com/in/aishapatel', github: 'github.com/aishapatel', location: 'Austin, TX' },
  });

  const summary = comp('text', { marginBottom: 16, color: '#475569', lineHeight: 1.6 }, {
    text: 'Machine Learning Engineer with 5+ years building production-grade NLP and computer vision systems. MS in Computer Science from UT Austin. Published researcher with 8 papers at NeurIPS, ICML, and CVPR.',
  });

  // Skills in a row
  const skillTitle = comp('section', { marginTop: 0, marginBottom: 10, color: t.headingColor, fontSize: 13, fontWeight: 700 }, { title: 'Technical Skills' });
  const sk1 = comp('skill-list', { marginBottom: 0 }, { title: 'Languages', skills: [{ name: 'Python', level: 5 }, { name: 'C++', level: 4 }, { name: 'Rust', level: 3 }, { name: 'TypeScript', level: 4 }] });
  const sk2 = comp('skill-list', { marginBottom: 0 }, { title: 'Frameworks', skills: [{ name: 'PyTorch', level: 5 }, { name: 'TensorFlow', level: 4 }, { name: 'Hugging Face', level: 5 }, { name: 'OpenCV', level: 4 }] });
  const sk3 = comp('skill-list', { marginBottom: 0 }, { title: 'Platforms', skills: [{ name: 'AWS', level: 4 }, { name: 'GCP', level: 4 }, { name: 'Docker', level: 5 }, { name: 'Kubernetes', level: 3 }] });
  const skillRow = makeRow(16, 'stretch', 'space-between', [skillTitle, sk1, sk2, sk3]);

  // Body: 2 columns (left: exp + edu, right: projects)
  const expTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Experience' });
  const e1 = comp('experience-item', { marginBottom: 12, color: '#475569' }, {
    role: 'ML Engineer', company: 'Google AI',
    startDate: '2021', endDate: 'Present', current: true, location: 'Austin, TX',
    bullets: ['Built LLM fine-tuning pipeline serving 10M+ daily queries', 'Reduced model inference latency by 60% through quantization'],
  });
  const e2 = comp('experience-item', { marginBottom: 12, color: '#475569' }, {
    role: 'Software Engineer', company: 'Meta AI',
    startDate: '2019', endDate: '2021', current: false, location: 'Menlo Park, CA',
    bullets: ['Developed CV models for AR glasses, improving detection by 18%', 'Built distributed training on 512-GPU clusters'],
  });
  const eduTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Education' });
  const d1 = comp('education-item', { marginBottom: 8, color: '#475569' }, { degree: 'M.S. Computer Science', school: 'UT Austin', year: '2019', honors: 'GPA 3.9/4.0' });
  const d2 = comp('education-item', { marginBottom: 8, color: '#475569' }, { degree: 'B.S. Computer Engineering', school: 'University of Mumbai', year: '2017', honors: 'First Class' });
  const leftBody = makeColumns(24, 2, [expTitle, e1, e2], [eduTitle, d1, d2], [], ['60%', '40%']);

  const projTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Projects' });
  const p1 = comp('project-item', { marginBottom: 8, color: '#475569' }, { name: 'DocuMind AI', description: 'Open-source document intelligence. 5.2K stars.', url: 'github.com/aishapatel/documind', technologies: ['PyTorch', 'Transformers', 'FastAPI'] });
  const p2 = comp('project-item', { marginBottom: 8, color: '#475569' }, { name: 'VisionLens', description: 'Real-time object detection for mobile. 30fps.', url: 'github.com/aishapatel/visionlens', technologies: ['OpenCV', 'TensorFlow Lite', 'Kotlin'] });

  const root = makeRow(0, 'stretch', 'flex-start', [header, summary, skillRow.parent, leftBody.parent, projTitle, p1, p2]);

  const allComps = [
    header, summary,
    skillRow.parent, ...skillRow.children,
    leftBody.parent, ...leftBody.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 7: Executive
// ══════════════════════════════════════════════════════════════
function executiveTemplate(): CVProjectState {
  const t = THEMES['executive-charcoal'];

  const header = comp('header', { marginBottom: 0, backgroundColor: '#1e293b', color: '#f8fafc', paddingTop: 20, paddingRight: 32, paddingBottom: 20, paddingLeft: 32 }, {
    name: 'Robert Thornton', title: 'Chief Executive Officer',
    contact: { email: 'r.thornton@corporate.com', phone: '+1 (555) 111-2222', linkedin: 'linkedin.com/in/rthornton', location: 'New York, NY' },
  });

  const summary = comp('text', { marginBottom: 16, color: '#334155', lineHeight: 1.6, fontSize: 14 }, {
    text: 'Seasoned C-suite executive with 20+ years driving transformational growth across Fortune 500 and PE-backed companies. Track record of $2B+ in revenue growth, 8 successful M&A transactions, and building high-performance cultures.',
  });

  // Metrics row
  const m1 = comp('text', { marginBottom: 0, textAlign: 'center', color: t.headingColor, fontSize: 12, fontWeight: 'bold' }, { text: '$2.4B\nTotal Revenue Growth' });
  const m2 = comp('text', { marginBottom: 0, textAlign: 'center', color: t.headingColor, fontSize: 12, fontWeight: 'bold' }, { text: '8\nM&A Transactions' });
  const m3 = comp('text', { marginBottom: 0, textAlign: 'center', color: t.headingColor, fontSize: 12, fontWeight: 'bold' }, { text: '3,500+\nTeam Members Led' });
  const m4 = comp('text', { marginBottom: 0, textAlign: 'center', color: t.headingColor, fontSize: 12, fontWeight: 'bold' }, { text: '15 Years\nBoard Experience' });
  const metricsRow = makeRow(16, 'center', 'space-around', [m1, m2, m3, m4]);

  // Body: 2 columns (left: experience, right: board + edu + cert)
  const expTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Executive Experience' });
  const x1 = comp('experience-item', { marginBottom: 14, color: '#334155' }, {
    role: 'CEO', company: 'Nexus Global Holdings',
    startDate: '2018', endDate: 'Present', current: true, location: 'New York, NY',
    bullets: ['Grew revenue from $180M to $2.4B over 6 years through acquisitions', 'Led digital transformation reducing costs by 25%'],
  });
  const x2 = comp('experience-item', { marginBottom: 14, color: '#334155' }, {
    role: 'COO', company: 'Sterling Industries',
    startDate: '2012', endDate: '2018', current: false, location: 'Chicago, IL',
    bullets: ['Streamlined 12 units into 4 divisions, improving EBITDA by 8pp', 'Closed 5 acquisitions totaling $800M in enterprise value'],
  });

  const boardTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Board & Advisory' });
  const b1 = comp('text', { marginBottom: 12, color: '#334155', fontSize: 12, lineHeight: 1.6 }, {
    text: '• Board Member, FinTech Ventures Inc. (2020–Present)\n• Advisory Board, Stanford GSB (2019–Present)\n• Board Member, United Way NYC (2016–2022)',
  });

  const eduTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Education' });
  const ed1 = comp('education-item', { marginBottom: 8, color: '#334155' }, { degree: 'MBA, Finance & Strategy', school: 'Harvard Business School', year: '2008', honors: 'Baker Scholar' });
  const ed2 = comp('education-item', { marginBottom: 8, color: '#334155' }, { degree: 'B.A. Economics', school: 'Yale University', year: '2004', honors: 'Magna Cum Laude' });

  const certTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Certifications' });
  const c1 = comp('certification-item', { marginBottom: 6, color: '#334155', fontSize: 12 }, { name: 'Chartered Financial Analyst (CFA)', issuer: 'CFA Institute', year: '2010' });

  const body = makeColumns(32, 2, [expTitle, x1, x2], [boardTitle, b1, eduTitle, ed1, ed2, certTitle, c1], [], ['55%', '45%']);

  const root = makeRow(0, 'stretch', 'flex-start', [header, summary, metricsRow.parent, body.parent]);

  const allComps = [
    header, summary,
    metricsRow.parent, ...metricsRow.children,
    body.parent, ...body.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 8: Warm Terracotta
// ══════════════════════════════════════════════════════════════
function warmTerracottaTemplate(): CVProjectState {
  const t = THEMES['warm-terracotta'];

  const header = comp('header', { marginBottom: 16, textAlign: 'center', color: t.headingColor }, {
    name: 'Sofia Rossi', title: 'Marketing Director & Brand Strategist',
    contact: { email: 'sofia.rossi@brand.co', phone: '+39 333 456 7890', linkedin: 'linkedin.com/in/sofiarossi', location: 'Milan, Italy' },
  });

  const summary = comp('text', { marginBottom: 18, color: t.bodyColor, lineHeight: 1.65, textAlign: 'center', fontStyle: 'italic', fontSize: 13 }, {
    text: 'Dynamic marketing leader with 12 years driving brand growth across luxury, fashion, and consumer goods. Expert in digital transformation, influencer marketing, and data-driven campaign optimization.',
  });

  // Body: 2 columns (left: experience + edu, right: skills + lang + awards)
  const expTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Experience' });
  const e1 = comp('experience-item', { marginBottom: 14, color: t.bodyColor }, {
    role: 'Marketing Director', company: 'Gucci',
    startDate: '2019', endDate: 'Present', current: true, location: 'Milan, Italy',
    bullets: ['Led global digital marketing for 45+ markets, online revenue +120%', 'Built influencer program with 500+ creators, 2B+ impressions annually'],
  });
  const e2 = comp('experience-item', { marginBottom: 14, color: t.bodyColor }, {
    role: 'Senior Brand Manager', company: 'L\'Oréal',
    startDate: '2015', endDate: '2019', current: false, location: 'Paris, France',
    bullets: ['Managed €50M marketing budget for 3 skincare brands across EMEA', 'Pioneered AR try-on, boosting e-commerce conversion by 35%'],
  });

  const eduTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Education' });
  const d1 = comp('education-item', { marginBottom: 8, color: t.bodyColor }, { degree: 'MBA, Marketing & Luxury Brand Management', school: 'Bocconi University', year: '2015', honors: 'Honors' });

  const skillTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Core Skills' });
  const sk1 = comp('skill-list', { marginBottom: 12 }, { title: 'Marketing', skills: [{ name: 'Digital Strategy', level: 5 }, { name: 'Brand Management', level: 5 }, { name: 'Influencer Marketing', level: 5 }, { name: 'Data Analytics', level: 4 }] });
  const sk2 = comp('skill-list', { marginBottom: 12 }, { title: 'Creative', skills: [{ name: 'Content Strategy', level: 5 }, { name: 'Video Production', level: 4 }, { name: 'Copywriting', level: 5 }, { name: 'Photography', level: 3 }] });

  const langTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Languages' });
  const l1 = comp('language-item', { marginBottom: 4, color: t.bodyColor }, { name: 'Italian', proficiency: 'Native' });
  const l2 = comp('language-item', { marginBottom: 4, color: t.bodyColor }, { name: 'English', proficiency: 'Fluent' });
  const l3 = comp('language-item', { marginBottom: 4, color: t.bodyColor }, { name: 'French', proficiency: 'Professional' });

  const awardTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Awards' });
  const a1 = comp('text', { marginBottom: 6, color: t.bodyColor, fontSize: 12, lineHeight: 1.6 }, {
    text: '• Cannes Lions Gold — Digital Craft (2023)\n• Effie Award — Marketing Effectiveness (2022)\n• Webby Award — Best Social Campaign (2021)',
  });

  const body = makeColumns(28, 2, [expTitle, e1, e2, eduTitle, d1], [skillTitle, sk1, sk2, langTitle, l1, l2, l3, awardTitle, a1], [], ['55%', '45%']);

  const root = makeRow(0, 'stretch', 'flex-start', [header, summary, body.parent]);

  const allComps = [
    header, summary,
    body.parent, ...body.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 9: Academic
// ══════════════════════════════════════════════════════════════
function academicTemplate(): CVProjectState {
  const t = THEMES['elegant-serif'];

  const header = comp('header', { marginBottom: 16, color: t.headingColor }, {
    name: 'Prof. James Nakamura', title: 'Associate Professor of Economics',
    contact: { email: 'j.nakamura@university.edu', phone: '+1 (555) 444-3333', location: 'Cambridge, MA', website: 'jnakamura.econ.harvard.edu' },
  });

  // Body: 2 columns (left: research + pub + teaching, right: edu + grants + conf + skills)
  const resTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Research & Publications' });
  const r1 = comp('experience-item', { marginBottom: 12, color: t.bodyColor }, {
    role: 'Principal Investigator', company: 'Harvard Economics Lab',
    startDate: '2018', endDate: 'Present', current: true, location: 'Cambridge, MA',
    bullets: ['NSF-funded research on behavioral economics ($1.2M grant)', 'Published 22 papers in QJE, AER, Econometrica', 'Developed auction mechanism adopted by FCC'],
  });

  const pubTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Selected Publications' });
  const pb1 = comp('text', { marginBottom: 8, color: t.bodyColor, fontSize: 12, lineHeight: 1.6 }, {
    text: 'Nakamura, J. (2024). "Dynamic Pricing in Platform Markets." QJE, 139(2), pp. 567–612.\n\nNakamura, J. & Liu, W. (2023). "Algorithmic Collusion." AER, 113(8), pp. 2041–2082.\n\nNakamura, J. (2022). "Auction Design for Public Goods." Econometrica, 90(4), pp. 1789–1824.',
  });

  const teachTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Teaching' });
  const t1 = comp('text', { marginBottom: 8, color: t.bodyColor, fontSize: 12, lineHeight: 1.6 }, {
    text: '• Econ 2010: Intermediate Microeconomics (120 students)\n• Econ 2120: Market Design (graduate, 35 students)\n• Econ 2990: Behavioral Economics Seminar (PhD, 12 students)',
  });

  const eduTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Education' });
  const d1 = comp('education-item', { marginBottom: 8, color: t.bodyColor }, { degree: 'Ph.D. in Economics', school: 'MIT', year: '2015', honors: 'Best Dissertation Award' });
  const d2 = comp('education-item', { marginBottom: 8, color: t.bodyColor }, { degree: 'M.A. in Economics', school: 'University of Tokyo', year: '2011', honors: 'Honors' });
  const d3 = comp('education-item', { marginBottom: 8, color: t.bodyColor }, { degree: 'B.A. in Mathematics', school: 'University of Tokyo', year: '2009', honors: 'Summa Cum Laude' });

  const grantTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Grants & Awards' });
  const g1 = comp('text', { marginBottom: 8, color: t.bodyColor, fontSize: 12, lineHeight: 1.6 }, {
    text: '• NSF CAREER Award ($550K, 2022–2027)\n• Sloan Research Fellowship ($75K, 2021)\n• Best Paper Award, Econometric Society (2020)',
  });

  const confTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Conference Presentations' });
  const c1 = comp('text', { marginBottom: 8, color: t.bodyColor, fontSize: 12, lineHeight: 1.6 }, {
    text: '• Invited speaker, Econometric Society World Congress (2024)\n• Keynote, Asian Meeting of the Econometric Society (2023)\n• NBER Summer Institute (2022, 2023, 2024)',
  });

  const skillTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Skills' });
  const sk1 = comp('skill-list', { marginBottom: 12 }, { title: '', skills: [{ name: 'Econometrics', level: 5 }, { name: 'R / Stata', level: 5 }, { name: 'Python', level: 4 }, { name: 'LaTeX', level: 5 }, { name: 'Game Theory', level: 5 }] });

  const body = makeColumns(32, 2, [resTitle, r1, pubTitle, pb1, teachTitle, t1], [eduTitle, d1, d2, d3, grantTitle, g1, confTitle, c1, skillTitle, sk1], [], ['55%', '45%']);

  const root = makeRow(0, 'stretch', 'flex-start', [header, body.parent]);

  const allComps = [
    header,
    body.parent, ...body.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 10: Entry-Level
// ══════════════════════════════════════════════════════════════
function entryLevelTemplate(): CVProjectState {
  const t = THEMES['tech-navy'];

  const header = comp('header', { marginBottom: 16, color: t.headingColor }, {
    name: 'Priya Sharma', title: 'Junior Software Developer',
    contact: { email: 'priya.sharma@email.com', phone: '+1 (555) 222-3333', linkedin: 'linkedin.com/in/priyasharma', github: 'github.com/priyasharma', location: 'Seattle, WA' },
  });

  const summary = comp('text', { marginBottom: 16, color: '#475569', lineHeight: 1.6 }, {
    text: 'Recent Computer Science graduate with a passion for building user-centric web applications. Strong foundation in React, Node.js, and cloud technologies.',
  });

  // Body: 2 columns (left: edu + proj + cert, right: exp + skills + lang)
  const eduTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Education' });
  const d1 = comp('education-item', { marginBottom: 8, color: '#475569' }, { degree: 'B.S. Computer Science', school: 'University of Washington', year: '2024', honors: 'GPA 3.8/4.0 — Dean\'s List' });

  const projTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Projects' });
  const p1 = comp('project-item', { marginBottom: 8, color: '#475569' }, { name: 'CampusConnect', description: 'Social platform for university students. 2,000+ active users.', technologies: ['React', 'Node.js', 'MongoDB', 'Socket.io'] });
  const p2 = comp('project-item', { marginBottom: 8, color: '#475569' }, { name: 'HealthTrack AI', description: 'ML-powered health monitoring app. 2nd place at Hackathon.', technologies: ['Python', 'TensorFlow', 'Flask', 'React Native'] });

  const certTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Certifications' });
  const c1 = comp('certification-item', { marginBottom: 6, color: '#475569', fontSize: 12 }, { name: 'AWS Certified Cloud Practitioner', issuer: 'AWS', year: '2024' });
  const c2 = comp('certification-item', { marginBottom: 6, color: '#475569', fontSize: 12 }, { name: 'Google UX Design Certificate', issuer: 'Google', year: '2023' });

  const expTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Experience' });
  const e1 = comp('experience-item', { marginBottom: 12, color: '#475569' }, {
    role: 'Software Engineering Intern', company: 'Microsoft',
    startDate: '2023', endDate: '2024', current: false, location: 'Redmond, WA',
    bullets: ['Developed React components for Outlook, improving accessibility by 30%', 'Implemented automated testing reducing bug detection time by 50%'],
  });
  const e2 = comp('experience-item', { marginBottom: 12, color: '#475569' }, {
    role: 'Teaching Assistant', company: 'University of Washington',
    startDate: '2022', endDate: '2023', current: false, location: 'Seattle, WA',
    bullets: ['Led weekly lab sessions for 60 students in Data Structures & Algorithms', 'Created interactive coding exercises improving engagement by 40%'],
  });

  const skillTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Skills' });
  const sk1 = comp('skill-list', { marginBottom: 12 }, { title: '', skills: [{ name: 'React', level: 4 }, { name: 'TypeScript', level: 4 }, { name: 'Node.js', level: 4 }, { name: 'Python', level: 3 }, { name: 'AWS', level: 3 }, { name: 'Git', level: 4 }] });

  const langTitle = comp('section', { marginTop: 0, marginBottom: 4, color: t.headingColor }, { title: 'Languages' });
  const l1 = comp('language-item', { marginBottom: 4, color: '#475569' }, { name: 'English', proficiency: 'Native' });
  const l2 = comp('language-item', { marginBottom: 4, color: '#475569' }, { name: 'Hindi', proficiency: 'Fluent' });

  const body = makeColumns(24, 2, [eduTitle, d1, projTitle, p1, p2, certTitle, c1, c2], [expTitle, e1, e2, skillTitle, sk1, langTitle, l1, l2], [], ['50%', '50%']);

  const root = makeRow(0, 'stretch', 'flex-start', [header, summary, body.parent]);

  const allComps = [
    header, summary,
    body.parent, ...body.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 11: Healthcare
// ══════════════════════════════════════════════════════════════
function healthcareTemplate(): CVProjectState {
  const t = THEMES['professional-blue'];

  const header = comp('header', { marginBottom: 16, backgroundColor: '#0c4a6e', color: '#f0f9ff', paddingTop: 16, paddingRight: 24, paddingBottom: 16, paddingLeft: 24 }, {
    name: 'Dr. Maria Santos', title: 'Board-Certified Internal Medicine Physician',
    contact: { email: 'm.santos@health.org', phone: '+1 (555) 777-8888', location: 'Boston, MA', linkedin: 'linkedin.com/in/drsantos' },
  });


  // Body: 2 columns (left: clinical + edu, right: cert + skills + lang + pub)
  const clinTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#0c4a6e' }, { title: 'Clinical Experience' });
  const c1 = comp('experience-item', { marginBottom: 12, color: '#334155' }, {
    role: 'Attending Physician', company: 'Massachusetts General Hospital',
    startDate: '2019', endDate: 'Present', current: true, location: 'Boston, MA',
    bullets: ['Manage inpatient care for 20+ patients daily across general medicine and ICU', 'Precept residents and students, receiving 98% satisfaction rating', 'Led quality initiative reducing readmission rates by 15%'],
  });
  const c2 = comp('experience-item', { marginBottom: 12, color: '#334155' }, {
    role: 'Resident Physician', company: 'Johns Hopkins Hospital',
    startDate: '2016', endDate: '2019', current: false, location: 'Baltimore, MD',
    bullets: ['Completed 3-year residency in Internal Medicine', 'Published 3 case studies in peer-reviewed journals'],
  });

  const eduTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#0c4a6e' }, { title: 'Education' });
  const d1 = comp('education-item', { marginBottom: 8, color: '#334155' }, { degree: 'M.D.', school: 'Harvard Medical School', year: '2016', honors: 'Honors' });
  const d2 = comp('education-item', { marginBottom: 8, color: '#334155' }, { degree: 'B.S. Biology', school: 'Stanford University', year: '2012', honors: 'Phi Beta Kappa' });

  const certTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#0c4a6e' }, { title: 'Board Certifications' });
  const ct1 = comp('certification-item', { marginBottom: 6, color: '#334155', fontSize: 12 }, { name: 'American Board of Internal Medicine', issuer: 'ABIM', year: '2019' });
  const ct2 = comp('certification-item', { marginBottom: 6, color: '#334155', fontSize: 12 }, { name: 'Advanced Cardiac Life Support (ACLS)', issuer: 'AHA', year: '2024' });

  const skillTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#0c4a6e' }, { title: 'Skills & Specialties' });
  const sk1 = comp('skill-list', { marginBottom: 12 }, { title: '', skills: [{ name: 'Internal Medicine', level: 5 }, { name: 'Critical Care', level: 4 }, { name: 'EHR / Epic', level: 5 }, { name: 'Clinical Research', level: 4 }, { name: 'Patient Education', level: 5 }] });

  const langTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#0c4a6e' }, { title: 'Languages' });
  const l1 = comp('language-item', { marginBottom: 4, color: '#334155' }, { name: 'English', proficiency: 'Native' });
  const l2 = comp('language-item', { marginBottom: 4, color: '#334155' }, { name: 'Spanish', proficiency: 'Fluent' });
  const l3 = comp('language-item', { marginBottom: 4, color: '#334155' }, { name: 'Portuguese', proficiency: 'Conversational' });

  const pubTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#0c4a6e' }, { title: 'Publications' });
  const pb1 = comp('text', { marginBottom: 6, color: '#334155', fontSize: 12, lineHeight: 1.6 }, {
    text: '• Santos, M. et al. (2023). "Novel Biomarkers in Sepsis Detection." JAMA Internal Medicine.\n• Santos, M. (2022). "Reducing Hospital Readmissions." NEJM Catalyst.',
  });

  const body = makeColumns(24, 2, [clinTitle, c1, c2, eduTitle, d1, d2], [certTitle, ct1, ct2, skillTitle, sk1, langTitle, l1, l2, l3, pubTitle, pb1], [], ['50%', '50%']);

  const root = makeRow(0, 'stretch', 'flex-start', [header, body.parent]);

  const allComps = [
    header,
    body.parent, ...body.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  TEMPLATE 12: Three Column
// ══════════════════════════════════════════════════════════════
function threeColumnTemplate(): CVProjectState {
  const t = THEMES['tech-navy'];

  const header = comp('header', { marginBottom: 16, color: '#1e293b', borderBottom: '2px solid #0ea5e9', paddingBottom: 12 }, {
    name: 'Liam O\'Connor', title: 'Full-Stack Developer & UX Designer',
    contact: { email: 'liam@oconnor.dev', phone: '+353 87 123 4567', location: 'Dublin, Ireland', linkedin: 'linkedin.com/in/liamoconnor' },
  });

  // Col 1: Experience
  const expTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#1e293b' }, { title: 'Experience' });
  const e1 = comp('experience-item', { marginBottom: 10, color: '#475569', fontSize: 12 }, {
    role: 'Senior Developer', company: 'Stripe',
    startDate: '2021', endDate: 'Present', current: true, location: 'Dublin',
    bullets: ['Built payment processing UI used by 1M+ merchants', 'Improved frontend performance by 40% through code splitting'],
  });
  const e2 = comp('experience-item', { marginBottom: 10, color: '#475569', fontSize: 12 }, {
    role: 'UX Engineer', company: 'Intercom',
    startDate: '2019', endDate: '2021', current: false, location: 'Dublin',
    bullets: ['Redesigned onboarding flow increasing activation by 25%'],
  });

  // Col 2: Skills + Education
  const skillTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#1e293b' }, { title: 'Skills' });
  const sk1 = comp('skill-list', { marginBottom: 10 }, { title: 'Frontend', skills: [{ name: 'React', level: 5 }, { name: 'TypeScript', level: 5 }, { name: 'CSS', level: 4 }, { name: 'Figma', level: 4 }] });
  const sk2 = comp('skill-list', { marginBottom: 10 }, { title: 'Backend', skills: [{ name: 'Node.js', level: 4 }, { name: 'PostgreSQL', level: 4 }, { name: 'GraphQL', level: 4 }, { name: 'AWS', level: 3 }] });

  const eduTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#1e293b' }, { title: 'Education' });
  const d1 = comp('education-item', { marginBottom: 6, color: '#475569', fontSize: 12 }, { degree: 'B.S. Computer Science', school: 'Trinity College Dublin', year: '2019' });

  // Col 3: Projects + Languages
  const projTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#1e293b' }, { title: 'Projects' });
  const p1 = comp('project-item', { marginBottom: 8, color: '#475569', fontSize: 12 }, { name: 'PayFlow', description: 'Open-source payment dashboard. 3.5K stars.', technologies: ['React', 'D3.js', 'Node.js'] });
  const p2 = comp('project-item', { marginBottom: 8, color: '#475569', fontSize: 12 }, { name: 'DesignTokens', description: 'Design system token manager.', technologies: ['TypeScript', 'Vite', 'Tailwind'] });

  const langTitle = comp('section', { marginTop: 0, marginBottom: 4, color: '#1e293b' }, { title: 'Languages' });
  const l1 = comp('language-item', { marginBottom: 4, color: '#475569', fontSize: 12 }, { name: 'English', proficiency: 'Native' });
  const l2 = comp('language-item', { marginBottom: 4, color: '#475569', fontSize: 12 }, { name: 'Irish', proficiency: 'Conversational' });

  const body = makeColumns(20, 3, [expTitle, e1, e2], [skillTitle, sk1, sk2, eduTitle, d1], [projTitle, p1, p2, langTitle, l1, l2]);

  const root = makeRow(0, 'stretch', 'flex-start', [header, body.parent]);

  const allComps = [
    header,
    body.parent, ...body.children,
    root.parent,
  ];
  const order = [root.parent.id];
  return makeState(t, allComps, order);
}

// ══════════════════════════════════════════════════════════════
//  Export all built-in templates
// ══════════════════════════════════════════════════════════════
export const BUILT_IN_TEMPLATES: CVTemplate[] = [
  {
    id: 'professional-blue',
    name: 'Professional',
    description: 'Two-column layout with sidebar for skills and main for experience. Refined corporate style.',
    category: 'professional',
    builtIn: true,
    state: professionalTemplate(),
  },
  {
    id: 'modern-dark',
    name: 'Modern Dark',
    description: 'Dark two-column layout with gold accents. Skills sidebar + experience main.',
    category: 'modern',
    builtIn: true,
    state: modernDarkTemplate(),
  },
  {
    id: 'elegant-serif',
    name: 'Elegant Serif',
    description: 'Academic two-column with serif typography. Education sidebar + research main.',
    category: 'academic',
    builtIn: true,
    state: elegantSerifTemplate(),
  },
  {
    id: 'minimal-clean',
    name: 'Minimal Clean',
    description: 'Ultra-clean two-column layout with generous whitespace. Refined and minimal.',
    category: 'minimal',
    builtIn: true,
    state: minimalCleanTemplate(),
  },
  {
    id: 'creative-sidebar',
    name: 'Creative Sidebar',
    description: 'Two-column layout with green sidebar. Bold and eye-catching.',
    category: 'creative',
    builtIn: true,
    state: creativeSidebarTemplate(),
  },
  {
    id: 'tech-portfolio',
    name: 'Tech Portfolio',
    description: 'Header + skills row + two-column body. Perfect for developers.',
    category: 'modern',
    builtIn: true,
    state: techPortfolioTemplate(),
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Metrics row + two-column layout. For senior leadership and C-suite.',
    category: 'professional',
    builtIn: true,
    state: executiveTemplate(),
  },
  {
    id: 'warm-terracotta',
    name: 'Warm Terracotta',
    description: 'Warm two-column layout for creative and marketing professionals.',
    category: 'creative',
    builtIn: true,
    state: warmTerracottaTemplate(),
  },
  {
    id: 'academic',
    name: 'Academic',
    description: 'Two-column layout with research focus. For professors and researchers.',
    category: 'academic',
    builtIn: true,
    state: academicTemplate(),
  },
  {
    id: 'entry-level',
    name: 'Entry Level',
    description: 'Clean two-column layout for new graduates and internships.',
    category: 'minimal',
    builtIn: true,
    state: entryLevelTemplate(),
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    description: 'Professional two-column layout for medical professionals.',
    category: 'professional',
    builtIn: true,
    state: healthcareTemplate(),
  },
  {
    id: 'three-column',
    name: 'Three Column',
    description: 'Equal three-column layout. Great for compact skill-heavy CVs.',
    category: 'modern',
    builtIn: true,
    state: threeColumnTemplate(),
  },
];
