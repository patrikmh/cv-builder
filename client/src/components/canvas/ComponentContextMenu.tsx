import React, { useEffect, useRef, useCallback } from 'react';
import { useCVStore } from '../../store/cv-store';
import { CVComponent, CVComponentType } from '../../types/cv-state';

// ─── Component type icons & labels ───
const TYPE_META: Record<CVComponentType, { icon: string; label: string }> = {
  'header':             { icon: '👤', label: 'Header' },
  'section':            { icon: '📂', label: 'Section' },
  'text':               { icon: '📝', label: 'Text' },
  'experience-item':    { icon: '💼', label: 'Experience' },
  'education-item':     { icon: '🎓', label: 'Education' },
  'skill-list':         { icon: '⚡', label: 'Skills' },
  'skill-item':         { icon: '🔹', label: 'Skill' },
  'project-item':       { icon: '🚀', label: 'Project' },
  'certification-item': { icon: '📜', label: 'Certification' },
  'language-item':      { icon: '🌐', label: 'Language' },
  'reference-item':     { icon: '🤝', label: 'Reference' },
  'divider':            { icon: '➖', label: 'Divider' },
  'image':              { icon: '🖼️', label: 'Image' },
  'columns':            { icon: '▦', label: 'Columns' },
  'column':             { icon: '▐', label: 'Column' },
  'row':                { icon: '▭', label: 'Row' },
  'spacer':             { icon: '↕️', label: 'Spacer' },
};

export function getTypeMeta(type: CVComponentType) {
  return TYPE_META[type] || { icon: '📦', label: type };
}

// ─── Reference Badge (shown on each canvas component) ───
export const ComponentBadge: React.FC<{ component: CVComponent; index: number }> = ({ component, index }) => {
  const meta = getTypeMeta(component.type);
  return (
    <span className="inline-flex items-center gap-0.5 text-[10px] leading-none font-mono text-gray-400 select-none pointer-events-none">
      <span>{meta.icon}</span>
      <span>#{index + 1}</span>
    </span>
  );
};

// ─── Context Menu ───
interface ContextMenuState {
  x: number;
  y: number;
  component: CVComponent;
}

interface ContextMenuProps {
  menu: ContextMenuState;
  onClose: () => void;
}

const AGENT_OPTIONS = [
  { agent: 'content', icon: '✍️', label: 'Edit content', desc: 'Rewrite, improve wording' },
  { agent: 'style',   icon: '🎨', label: 'Edit style',   desc: 'Colors, font, layout' },
  { agent: 'layout',  icon: '📐', label: 'Edit layout',  desc: 'Position, size, reorder' },
  { agent: 'ats',     icon: '🎯', label: 'ATS optimize',  desc: 'Keywords, job match' },
] as const;

export const ComponentContextMenu: React.FC<ContextMenuProps> = ({ menu, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  const {
    addChatMessage,
    components,
    componentOrder,
    selectComponent,
    removeComponent,
    duplicateComponent,
  } = useCVStore();

  const meta = getTypeMeta(menu.component.type);
  const idx = componentOrder.indexOf(menu.component.id);

  // Close on outside click / Escape
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const sendToAgent = useCallback((agent: string) => {
    const comp = menu.component;
    const compSummary = summarizeComponent(comp);
    const agentLabel = agent.charAt(0).toUpperCase() + agent.slice(1);

    const userMsg = {
      id: `msg-${Date.now()}`,
      role: 'user' as const,
      content: `🎯 Edit ${meta.label} #${idx + 1} (${comp.id}) with ${agentLabel} Agent:\n\n${compSummary}`,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);
    onClose();

    // Auto-send to chat endpoint
    // We dispatch a custom event so ChatPanel can pick it up and send
    window.dispatchEvent(new CustomEvent('cv-agent-edit', {
      detail: { componentId: comp.id, agent, message: userMsg.content },
    }));
  }, [menu.component, meta, idx, addChatMessage, onClose]);

  const markForChat = useCallback(() => {
    const comp = menu.component;
    const compSummary = summarizeComponent(comp);

    const userMsg = {
      id: `msg-${Date.now()}`,
      role: 'user' as const,
      content: `📌 Marked for editing — ${meta.label} #${idx + 1} (${comp.id}):\n\n${compSummary}\n\n(Edit this component via chat)`,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);
    onClose();

    // Switch to chat tab
    window.dispatchEvent(new CustomEvent('cv-switch-tab', { detail: { tab: 'chat' } }));
  }, [menu.component, meta, idx, addChatMessage, onClose]);

  // Position the menu, keeping it inside viewport
  const menuStyle: React.CSSProperties = {
    position: 'fixed',
    left: menu.x,
    top: menu.y,
    zIndex: 1000,
    minWidth: 220,
  };

  return (
    <div ref={ref} style={menuStyle} className="bg-white rounded-xl shadow-2xl border border-gray-200 py-1.5 overflow-hidden animate-in fade-in duration-100">
      {/* Header */}
      <div className="px-3 py-2 border-b border-gray-100 flex items-center gap-2">
        <span className="text-base">{meta.icon}</span>
        <div>
          <div className="text-sm font-semibold text-gray-800">{meta.label}</div>
          <div className="text-[10px] font-mono text-gray-400">#{idx + 1} · {menu.component.id}</div>
        </div>
      </div>

      {/* Agent Edit Options */}
      <div className="py-1">
        <div className="px-3 py-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Edit with Agent</div>
        {AGENT_OPTIONS.map(({ agent, icon, label, desc }) => (
          <button
            key={agent}
            onClick={() => sendToAgent(agent)}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left hover:bg-blue-50 transition group"
          >
            <span className="text-sm">{icon}</span>
            <div>
              <div className="text-sm text-gray-700 group-hover:text-blue-700">{label}</div>
              <div className="text-[10px] text-gray-400">{desc}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Mark for Chat */}
      <div className="py-1 border-t border-gray-100">
        <button
          onClick={markForChat}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left hover:bg-amber-50 transition group"
        >
          <span className="text-sm">📌</span>
          <div>
            <div className="text-sm text-gray-700 group-hover:text-amber-700">Mark for chat editing</div>
            <div className="text-[10px] text-gray-400">Send reference to chat panel</div>
          </div>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="py-1 border-t border-gray-100">
        <button
          onClick={() => { duplicateComponent(menu.component.id); onClose(); }}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left hover:bg-gray-50 transition"
        >
          <span className="text-sm">📋</span>
          <span className="text-sm text-gray-700">Duplicate</span>
        </button>
        <button
          onClick={() => { selectComponent(menu.component.id); onClose(); }}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left hover:bg-gray-50 transition"
        >
          <span className="text-sm">🖱️</span>
          <span className="text-sm text-gray-700">Select</span>
        </button>
        <button
          onClick={() => { removeComponent(menu.component.id); onClose(); }}
          className="w-full flex items-center gap-2.5 px-3 py-1.5 text-left hover:bg-red-50 transition"
        >
          <span className="text-sm">🗑️</span>
          <span className="text-sm text-red-600">Delete</span>
        </button>
      </div>
    </div>
  );
};

// ─── Helpers ───
function summarizeComponent(comp: CVComponent): string {
  const c = comp.content as Record<string, unknown>;
  const lines: string[] = [];
  const typeLabel = getTypeMeta(comp.type).label;

  lines.push(`Type: ${typeLabel}`);
  lines.push(`ID: ${comp.id}`);

  // Show key content fields
  if (c.name) lines.push(`Name: ${c.name}`);
  if (c.title) lines.push(`Title: ${c.title}`);
  if (c.text) lines.push(`Text: ${String(c.text).slice(0, 120)}`);
  if (c.role) lines.push(`Role: ${c.role}`);
  if (c.company) lines.push(`Company: ${c.company}`);
  if (c.degree) lines.push(`Degree: ${c.degree}`);
  if (c.school) lines.push(`School: ${c.school}`);
  if (c.description) lines.push(`Description: ${String(c.description).slice(0, 120)}`);
  if (c.bullets && Array.isArray(c.bullets)) lines.push(`Bullets: ${(c.bullets as string[]).length} items`);
  if (c.skills && Array.isArray(c.skills)) lines.push(`Skills: ${(c.skills as unknown[]).length} items`);
  if (c.contact && typeof c.contact === 'object') {
    const ct = c.contact as Record<string, string>;
    if (ct.email) lines.push(`Email: ${ct.email}`);
  }

  // Style info
  const s = comp.style;
  if (s.fontSize) lines.push(`Font size: ${s.fontSize}px`);
  if (s.fontWeight) lines.push(`Weight: ${s.fontWeight}`);
  if (s.color) lines.push(`Color: ${s.color}`);

  return lines.join('\n');
}
