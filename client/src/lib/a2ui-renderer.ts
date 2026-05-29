/**
 * A2UI Integration Layer
 *
 * Converts between our internal CV state model and A2UI surface JSON.
 * This allows the agent team to generate A2UI JSON which we then
 * translate to our canvas components.
 *
 * A2UI component catalog:
 * - Layout: Row, Column, List, Card
 * - Content: Text, Image, Icon, Video, AudioPlayer
 * - Input: TextField, CheckBox, Slider, DateTimeInput, ChoicePicker
 * - Navigation: Button, Tabs, Modal
 * - Decoration: Divider
 */

import { CVComponent, CVProjectState, CVComponentType } from '../types/cv-state';
import { generateId } from '../store/cv-store';

// ─── A2UI JSON Types (simplified) ───
interface A2UIComponent {
  id: string;
  type: string;
  properties?: Record<string, unknown>;
  children?: A2UIComponent[];
  data?: Record<string, unknown>;
}

interface A2UISurface {
  surfaceId: string;
  root: A2UIComponent;
}

// ─── A2UI type → CVComponent type mapping ───
const A2UI_TO_CV_MAP: Record<string, CVComponentType> = {
  Card: 'section',
  Text: 'text',
  Row: 'section',
  Column: 'section',
  List: 'skill-list',
  Divider: 'divider',
  Image: 'header', // If it contains a header image
};

/**
 * Convert A2UI surface JSON to our internal component state.
 * The agent generates A2UI JSON; we translate it to CVComponents.
 */
export function a2uiToCVComponents(surface: A2UISurface): {
  components: Record<string, CVComponent>;
  order: string[];
} {
  const components: Record<string, CVComponent> = {};
  const order: string[] = [];

  function processA2UIComponent(a2uiComp: A2UIComponent, depth: number = 0): void {
    const cvType = mapA2UIType(a2uiComp);
    const content = extractContent(a2uiComp);

    const cvComp: CVComponent = {
      id: generateId('a2ui'),
      type: cvType,
      position: { x: 0, y: 0 },
      size: { width: '100%', height: 'auto' },
      style: extractStyle(a2uiComp),
      content,
      children: [],
    };

    components[cvComp.id] = cvComp;
    order.push(cvComp.id);

    // Process children recursively
    if (a2uiComp.children) {
      for (const child of a2uiComp.children) {
        processA2UIComponent(child, depth + 1);
      }
    }
  }

  processA2UIComponent(surface.root);
  return { components, order };
}

/**
 * Convert our internal state back to A2UI surface JSON.
 * Useful for sending current state to the agent.
 */
export function cvToA2UISurface(state: CVProjectState): A2UISurface {
  const children: A2UIComponent[] = [];

  for (const id of state.componentOrder) {
    const comp = state.components[id];
    if (!comp) continue;

    children.push(cvComponentToA2UI(comp));
  }

  return {
    surfaceId: state.a2uiSurface?.surfaceId || `surface-${state.id}`,
    root: {
      id: 'root',
      type: 'Column',
      children,
    },
  };
}

// ─── Internal helpers ───

function mapA2UIType(a2uiComp: A2UIComponent): CVComponentType {
  const type = a2uiComp.type;

  // Check explicit mapping
  if (A2UI_TO_CV_MAP[type]) return A2UI_TO_CV_MAP[type];

  // Heuristic: check properties for hints
  const props = a2uiComp.properties || {};
  if (props['data-type'] === 'header') return 'header';
  if (props['data-type'] === 'experience') return 'experience-item';
  if (props['data-type'] === 'education') return 'education-item';
  if (props['data-type'] === 'skill') return 'skill-list';
  if (props['data-type'] === 'project') return 'project-item';

  // Default to text
  return 'text';
}

function extractContent(a2uiComp: A2UIComponent): Record<string, unknown> {
  const type = a2uiComp.type;
  const props = a2uiComp.properties || {};
  const data = a2uiComp.data || {};

  switch (type) {
    case 'Text':
      return { text: (props.text as string) || (data.text as string) || '', variant: 'body' };

    case 'Card':
      return { title: (props.title as string) || '' };

    case 'Divider':
      return { style: (props.lineStyle as string) || 'solid', thickness: 1 };

    case 'List':
      return {
        title: (props.title as string) || '',
        skills: Array.isArray(data.items)
          ? data.items.map((item: unknown) => ({ name: String(item), level: undefined }))
          : [],
      };

    default:
      // Try to extract meaningful content from properties
      return { ...props, ...data };
  }
}

function extractStyle(a2uiComp: A2UIComponent): Record<string, unknown> {
  const props = a2uiComp.properties || {};
  return {
    fontSize: props.fontSize,
    fontWeight: props.fontWeight,
    color: props.color,
    backgroundColor: props.backgroundColor,
    textAlign: props.textAlign,
    marginTop: props.marginTop,
    marginBottom: props.marginBottom,
  };
}

function cvComponentToA2UI(comp: CVComponent): A2UIComponent {
  const content = comp.content as Record<string, unknown>;

  switch (comp.type) {
    case 'header':
      return {
        id: comp.id,
        type: 'Card',
        properties: {
          'data-type': 'header',
          name: content.name,
          title: content.title,
          contact: content.contact,
        },
      };

    case 'section':
      return {
        id: comp.id,
        type: 'Card',
        properties: {
          'data-type': 'section',
          title: (content as Record<string, unknown>).title,
        },
      };

    case 'text':
      return {
        id: comp.id,
        type: 'Text',
        properties: {
          text: (content as Record<string, unknown>).text,
        },
      };

    case 'divider':
      return { id: comp.id, type: 'Divider' };

    case 'skill-list':
      return {
        id: comp.id,
        type: 'List',
        properties: { 'data-type': 'skill', title: (content as Record<string, unknown>).title },
        data: { items: (content as { skills?: Array<{ name: string }> }).skills?.map((s) => s.name) || [] },
      };

    default:
      return {
        id: comp.id,
        type: 'Card',
        properties: { 'data-type': comp.type, ...content },
      };
  }
}
