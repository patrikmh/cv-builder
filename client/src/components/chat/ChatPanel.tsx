import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useCVStore } from '../../store/cv-store';
import { ChatMessage } from '../../types/cv-state';

const API_URL = '/api/chat';
const INGEST_URL = '/api/ingest/url';
const INGEST_FILE = '/api/ingest/file';

export const ChatPanel: React.FC = () => {
  const { chatMessages, addChatMessage, exportState, applyStateUpdate } = useCVStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Listen for agent-edit events from context menu
  useEffect(() => {
    const handler = (e: Event) => {
      const { componentId, agent, message } = (e as CustomEvent).detail;
      sendAgentMessage(message, agent);
    };
    window.addEventListener('cv-agent-edit', handler);
    return () => window.removeEventListener('cv-agent-edit', handler);
  }, []);

  const sendAgentMessage = useCallback(async (message: string, targetAgent?: string) => {
    if (isLoading) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);
    setIsLoading(true);

    try {
      const currentState = exportState();

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          current_state: currentState,
          target_agent: targetAgent || null,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.statusText}`);
      }

      const data = await response.json();

      // Add agent response
      const agentMsg: ChatMessage = {
        id: `msg-${Date.now()}-agent`,
        role: 'agent',
        content: data.message || 'CV updated.',
        timestamp: new Date().toISOString(),
      };
      addChatMessage(agentMsg);

      // Apply state update if provided
      if (data.state_update) {
        applyStateUpdate(data.state_update);
      }
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        role: 'agent',
        content: `⚠️ Error: ${error instanceof Error ? error.message : 'Failed to reach agent. Is the server running?'}`,
        timestamp: new Date().toISOString(),
      };
      addChatMessage(errorMsg);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, addChatMessage, exportState, applyStateUpdate]);

  const handleSend = () => {
    const message = input.trim();
    if (!message) return;
    setInput('');
    sendAgentMessage(message);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ─── URL ingestion ───
  const handleUrlIngest = async () => {
    const url = urlInput.trim();
    if (!url) return;
    if (isLoading) return;

    setIsLoading(true);
    setUrlInput('');
    setShowUrlInput(false);

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: `📎 Import from: ${url}`,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);

    try {
      const currentState = exportState();
      const response = await fetch(INGEST_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: url,
          current_state: currentState,
          target_agent: null,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'URL fetch failed');
      }

      const data = await response.json();
      const agentMsg: ChatMessage = {
        id: `msg-${Date.now()}-agent`,
        role: 'agent',
        content: data.message || 'Content imported successfully.',
        timestamp: new Date().toISOString(),
      };
      addChatMessage(agentMsg);

      if (data.state_update) {
        applyStateUpdate(data.state_update);
      }
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        role: 'agent',
        content: `⚠️ ${error instanceof Error ? error.message : 'Failed to fetch URL'}`,
        timestamp: new Date().toISOString(),
      };
      addChatMessage(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── File ingestion ───
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isLoading) return;

    setIsLoading(true);

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: `📄 Upload: ${file.name}`,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(INGEST_FILE, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'File upload failed');
      }

      const data = await response.json();
      const agentMsg: ChatMessage = {
        id: `msg-${Date.now()}-agent`,
        role: 'agent',
        content: data.message || 'File uploaded and parsed successfully.',
        timestamp: new Date().toISOString(),
      };
      addChatMessage(agentMsg);

      if (data.state_update) {
        applyStateUpdate(data.state_update);
      }
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: `msg-${Date.now()}-error`,
        role: 'agent',
        content: `⚠️ ${error instanceof Error ? error.message : 'Failed to process file'}`,
        timestamp: new Date().toISOString(),
      };
      addChatMessage(errorMsg);
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {chatMessages.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="text-4xl mb-3">🤖</div>
            <p className="text-sm font-medium">Agent Chat</p>
            <p className="text-xs mt-1 text-gray-300">
              Ask the agent to build or modify your CV.
              <br />
              <span className="text-gray-400">Right-click a component for targeted edits.</span>
              <br />
              <span className="text-gray-400">Paste a URL or upload a file to auto-import.</span>
            </p>
          </div>
        )}

        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] px-3 py-2 rounded-lg text-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : msg.content.startsWith('⚠️')
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {msg.content.split('\n').map((line, i) => (
                <React.Fragment key={i}>
                  {line.startsWith('🎯') || line.startsWith('📌') ? (
                    <span className="font-medium">{line}</span>
                  ) : line.startsWith('Type:') || line.startsWith('ID:') || line.startsWith('Name:') || line.startsWith('Role:') || line.startsWith('Text:') || line.startsWith('Company:') || line.startsWith('Degree:') || line.startsWith('School:') ? (
                    <span className="text-xs opacity-80 block">{line}</span>
                  ) : (
                    <span>{line}</span>
                  )}
                  {i < msg.content.split('\n').length - 1 && <br />}
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 text-gray-500 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              Agent is thinking...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ─── Ingestion tools (URL + File) ─── */}
      <div className="px-3 pt-2 pb-1 border-t border-gray-200 space-y-2">
        {/* URL input (collapsible) */}
        {showUrlInput && (
          <div className="flex gap-2">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleUrlIngest(); }}
              placeholder="Paste LinkedIn, GitHub, or portfolio URL..."
              disabled={isLoading}
              className="flex-1 px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-400 disabled:opacity-50"
            />
            <button
              onClick={handleUrlIngest}
              disabled={isLoading || !urlInput.trim()}
              className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              Fetch
            </button>
            <button
              onClick={() => setShowUrlInput(false)}
              className="px-2 py-1.5 text-xs text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        )}

        {/* Quick action buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowUrlInput(!showUrlInput)}
            className={`flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border transition ${
              showUrlInput ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
            title="Import from URL"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            URL
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 transition disabled:opacity-50"
            title="Upload PDF or DOCX"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            Upload
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
          </button>
        </div>
      </div>

      {/* ─── Chat input ─── */}
      <div className="p-3 border-t border-gray-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask the agent to modify your CV..."
            disabled={isLoading}
            className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300 focus:border-blue-400 disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};
