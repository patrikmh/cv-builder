import React, { useState, useEffect } from 'react';
import { Header } from './Header';
import { ComponentTree } from '../editor/ComponentTree';
import { CVForm } from '../form/CVForm';
import { ChatPanel } from '../chat/ChatPanel';
import { Canvas } from '../canvas/Canvas';
import { ComponentLibrary } from '../canvas/ComponentLibrary';
import { PropertiesPanel } from '../canvas/PropertiesPanel';
import { ThemeEditor } from '../canvas/ThemeEditor';
import { useCVStore } from '../../store/cv-store';

type RightTab = 'form' | 'tree' | 'chat';
type LeftTab = 'components' | 'properties' | 'theme';

export const AppLayout: React.FC = () => {
  const [rightTab, setRightTab] = useState<RightTab>('form');
  const [leftTab, setLeftTab] = useState<LeftTab>('components');
  const selectedId = useCVStore((s) => s.selectedId);

  // Auto-switch to properties when something is selected
  useEffect(() => {
    if (selectedId) setLeftTab('properties');
  }, [selectedId]);

  // Listen for tab-switch events from context menu
  useEffect(() => {
    const handler = (e: Event) => {
      const { tab } = (e as CustomEvent).detail;
      if (tab === 'chat' || tab === 'form' || tab === 'tree') {
        setRightTab(tab);
      }
    };
    window.addEventListener('cv-switch-tab', handler);
    return () => window.removeEventListener('cv-switch-tab', handler);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        {/* Left: Component Library / Properties Panel */}
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
          {/* Left tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setLeftTab('components')}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition ${
                leftTab === 'components'
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add
            </button>
            <button
              onClick={() => setLeftTab('properties')}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition ${
                leftTab === 'properties'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Style
            </button>
            <button
              onClick={() => setLeftTab('theme')}
              className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition ${
                leftTab === 'theme'
                  ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
              Theme
            </button>
          </div>

          {/* Left content */}
          <div className="flex-1 overflow-y-auto relative">
            {leftTab === 'components' && <ComponentLibrary />}
            {leftTab === 'properties' && (
              selectedId ? (
                <PropertiesPanel key={selectedId} componentId={selectedId} />
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-gray-400 px-4 text-center">
                  <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                  </svg>
                  <p className="text-xs">Select a component on the canvas to edit its properties</p>
                </div>
              )
            )}
            {leftTab === 'theme' && <ThemeEditor />}
          </div>
        </div>

        {/* Center: Canvas Area */}
        <div className="flex-1 overflow-auto bg-gray-200 p-8">
          <Canvas />
        </div>

        {/* Right: Tabs Panel (Form, Tree, Chat) */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col flex-shrink-0">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <TabButton active={rightTab === 'form'} onClick={() => setRightTab('form')}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Form
            </TabButton>
            <TabButton active={rightTab === 'tree'} onClick={() => setRightTab('tree')}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              Tree
            </TabButton>
            <TabButton active={rightTab === 'chat'} onClick={() => setRightTab('chat')}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Chat
            </TabButton>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {rightTab === 'form' && <CVForm />}
            {rightTab === 'tree' && <ComponentTree />}
            {rightTab === 'chat' && <ChatPanel />}
          </div>
        </div>
      </div>
    </div>
  );
};

const TabButton: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium transition ${
      active
        ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
    }`}
  >
    {children}
  </button>
);
