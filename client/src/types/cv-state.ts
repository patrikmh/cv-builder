// ─── CV Builder — Central JSON State Types ───
// This is the single source of truth for the entire CV design.
// Updated on every change (agent or manual).

// ─── Positions & Sizing ───
export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: string | number; // "100%" or px value
  height: string | number; // "auto" or px value
}

// ─── Styling ───
export interface ComponentStyle {
  fontSize?: number;
  fontWeight?: 'normal' | 'bold' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';
  fontFamily?: string;
  color?: string;
  backgroundColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  paddingRight?: number;
  borderRadius?: number;
  borderWidth?: number;
  borderColor?: string;
  opacity?: number;
  lineHeight?: number;
  letterSpacing?: number;
  textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  [key: string]: unknown;
}

// ─── Theme ───
export interface CVTheme {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  headingColor: string;
  bodyColor: string;
  accentColor: string;
  fontFamily: string;
  headingFont: string;
  fontSize: number;
  lineHeight: number;
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  // Advanced design
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundGradient?: string;
  sidebarColor?: string;
  sidebarWidth?: string;
  borderColor?: string;
  linkColor?: string;
  sectionDividerColor?: string;
  headerBackgroundColor?: string;
  headerTextColor?: string;
}

// ─── Component Types ───
export type CVComponentType =
  | 'header'
  | 'section'
  | 'text'
  | 'experience-item'
  | 'education-item'
  | 'skill-list'
  | 'skill-item'
  | 'project-item'
  | 'certification-item'
  | 'language-item'
  | 'reference-item'
  | 'divider'
  | 'image'
  | 'columns'
  | 'column'
  | 'row'
  | 'spacer';

// ─── Content Types per Component ───
export interface HeaderContent {
  name: string;
  title: string;
  photo?: string;
  contact: {
    email?: string;
    phone?: string;
    linkedin?: string;
    website?: string;
    location?: string;
  };
}

export interface SectionContent {
  title: string;
}

export interface TextContent {
  text: string;
  variant?: 'body' | 'caption' | 'overline' | 'label';
}

export interface ExperienceItemContent {
  role: string;
  company: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
  location?: string;
}

export interface EducationItemContent {
  degree: string;
  school: string;
  year: string;
  honors?: string;
  gpa?: string;
}

export interface SkillListContent {
  title: string;
  skills: Array<{ name: string; level?: 1 | 2 | 3 | 4 | 5 }>;
}

export interface ProjectItemContent {
  name: string;
  description: string;
  url?: string;
  technologies?: string[];
}

export interface CertificationItemContent {
  name: string;
  issuer: string;
  date: string;
}

export interface LanguageItemContent {
  name: string;
  proficiency: 'Native' | 'Fluent' | 'Advanced' | 'Intermediate' | 'Basic';
}

export interface ReferenceItemContent {
  name: string;
  title: string;
  company: string;
  contact?: string;
}

export interface DividerContent {
  style?: 'solid' | 'dashed' | 'dotted';
  thickness?: number;
  color?: string;
}

export interface SpacerContent {
  height: number;
}

export interface ColumnsContent {
  count: 2 | 3;
  gap: number;
}

export interface RowContent {
  gap: number;
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between';
}

export type ComponentContent =
  | HeaderContent
  | SectionContent
  | TextContent
  | ExperienceItemContent
  | EducationItemContent
  | SkillListContent
  | ProjectItemContent
  | CertificationItemContent
  | LanguageItemContent
  | ReferenceItemContent
  | DividerContent
  | SpacerContent
  | ColumnsContent
  | RowContent
  | Record<string, unknown>;

// ─── CV Component ───
export interface CVComponent {
  id: string;
  type: CVComponentType;
  groupId?: string;
  position: Position;
  size: Size;
  style: ComponentStyle;
  content: ComponentContent;
  children: string[]; // child component IDs
  locked?: boolean;
  visible?: boolean;
}

// ─── Groups ───
export interface ComponentGroup {
  id: string;
  label: string;
  componentIds: string[];
  collapsed?: boolean;
}

// ─── Pages ───
export interface CVPage {
  pageNumber: number;
  componentIds: string[];
}

// ─── Canvas Config ───
export interface CanvasConfig {
  pageSize: 'A4' | 'Letter' | 'Legal';
  orientation: 'portrait' | 'landscape';
  scale: number; // zoom level
}

// ─── Form Data (structured input from user) ───
export interface CVFormData {
  header: HeaderContent;
  summary: string;
  experience: ExperienceItemContent[];
  education: EducationItemContent[];
  skills: SkillListContent[];
  projects: ProjectItemContent[];
  certifications: CertificationItemContent[];
  languages: LanguageItemContent[];
  references: ReferenceItemContent[];
  otherSections: Array<{
    title: string;
    content: string;
  }>;
}

// ─── A2UI Surface State ───
export interface A2UISurfaceState {
  surfaceId: string;
  messages: unknown[]; // A2UI protocol messages
  lastUpdated: number;
}

// ─── Complete CV Project State ───
export interface CVProjectState {
  id: string;
  name: string;
  version: number;
  canvas: CanvasConfig;
  theme: CVTheme;
  components: Record<string, CVComponent>; // ID → component
  componentOrder: string[]; // ordered component IDs (top to bottom)
  groups: Record<string, ComponentGroup>;
  pages: CVPage[];
  formData: CVFormData;
  a2uiSurface?: A2UISurfaceState;
  createdAt: string;
  updatedAt: string;
}

// ─── Chat Messages ───
export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: string;
  stateSnapshot?: string; // JSON snapshot of state when message was sent
}

// ─── Agent Types ───
export interface AgentRequest {
  message: string;
  currentState: CVProjectState;
  targetAgent?: string;
}

export interface AgentResponse {
  message: string;
  stateUpdate: Partial<CVProjectState>;
  agentUsed: string;
}

// ─── Default Theme ───
export const DEFAULT_THEME: CVTheme = {
  id: 'professional-blue',
  name: 'Professional Blue',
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
};

// ─── Image Content ───
export interface ImageContent {
  src: string;
  alt: string;
  width?: string;
  height?: string;
  borderRadius?: string;
  objectFit?: 'cover' | 'contain' | 'fill';
}

// ─── Template ───
export interface CVTemplate {
  id: string;
  name: string;
  description: string;
  category: 'professional' | 'modern' | 'creative' | 'minimal' | 'academic';
  thumbnail?: string;
  builtIn: boolean;
  state: CVProjectState;
}

// ─── Default Canvas Config ───
export const DEFAULT_CANVAS: CanvasConfig = {
  pageSize: 'A4',
  orientation: 'portrait',
  scale: 1,
};

// ─── Default Form Data ───
export const DEFAULT_FORM_DATA: CVFormData = {
  header: {
    name: '',
    title: '',
    contact: {},
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  references: [],
  otherSections: [],
};
