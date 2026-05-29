# CV Builder — Full Specification

## Overview
A resume/CV creation app where an AI agent team uses A2UI's declarative component protocol to compose CVs on an interactive WYSIWYG canvas. Users can edit everything manually on the canvas, and export to PDF.

---

## UX Flow

### 1. Form + Chat Hybrid
- **Step 1 — Structured Form:** User fills in structured fields for their CV data
- **Step 2 — Agent Chat:** User chats with the agent team to refine, optimize, and customize the layout/content
- The agent generates A2UI JSON that renders as a live CV on the canvas

### 2. Split View (Editor + Preview)
- **Left panel:** A2UI component tree editor (shows the JSON structure, editable)
- **Right panel:** Live A4 preview that renders the components in real-time
- Both panels sync bidirectionally via a **single JSON state object**

### 3. Single JSON State (Source of Truth)
- A JSON document represents the **complete current state** of the design at all times
- Contains: component tree, content, positions, sizes, styling, grouping, page breaks
- Updated on **every change** — whether from agent generation, manual edit, drag-and-drop, inline text edit, etc.
- This JSON is what gets persisted, shared, and exported

---

## CV Sections (Form Captures All)
- Header / Contact (photo, name, title, phone, email, LinkedIn, website, location)
- Professional Summary (2-3 sentences)
- Work Experience (title, company, dates, bullet points)
- Education (degree, school, year, honors)
- Skills (technical + soft, with optional proficiency levels)
- References (name, title, company, contact)
- Projects (descriptions, links)
- Certifications (name, issuing body, date)
- Languages (name + proficiency)
- Other sections (volunteer, publications, awards, interests)

---

## Canvas WYSIWYG Editor (Built from Scratch)

### Tech: @dnd-kit + custom implementation
- **React + Vite + Tailwind** for the app shell
- **@dnd-kit** for drag-and-drop
- Custom resize handles, contentEditable for inline text
- All built from scratch for full control

### Editing Capabilities
| Feature | Description |
|---|---|
| Inline text editing | Click any text → edit directly on canvas |
| Resize components | Drag handles to resize sections |
| Style toolbar | Floating toolbar: color, font, size, weight |
| Reorder via DnD | Drag sections to rearrange |
| Add from library | Sidebar with component library to drag onto canvas |
| Delete components | Click to remove |
| Undo/Redo | Full undo/redo stack for all manual edits |
| Group/Ungroup | Keep related components as a unit |

### Canvas ↔ State Sync
- Every manual edit updates the central JSON state immediately
- When user chats with agent again, agent reads the current JSON state and works from there
- Agent changes update the JSON, which re-renders the canvas

---

## Multi-Agent Architecture

**Model:** z-ai/glm-5.1 (for all agents)

### Agent Team

| Agent | Responsibility |
|---|---|
| **Orchestrator Agent** | Coordinates other agents, handles user chat, routes requests |
| **Layout Agent** | Decides overall structure (1-col, 2-col, section placement, page breaks) |
| **Content Agent** | Writes/optimizes section text (summary, bullets, action verbs, quantified achievements) |
| **Style/Theme Agent** | Applies theme, colors, typography, spacing |
| **ATS/Job-Fit Agent** | Analyzes job descriptions, tailors CV keywords and emphasis |
| **Data Ingestion Agent** | Fetches content from external sources |

### Data Ingestion Sources
- LinkedIn URL scraping
- Upload existing CV (PDF/DOCX) — agent extracts everything
- Paste raw text or other URLs (GitHub, portfolio, etc.)

### Job-Ad Tailoring
- Paste job description text
- Provide job posting URL (agent fetches + analyzes)
- Generic industry/role optimization without specific job ad

---

## PDF Export
- **Save as PDF** — one-click export to A4 PDF
- **Multi-page support** — auto-paginate when CV exceeds one page
- **Save projects** — full backend persistence for resume/reload
- **Shareable link** — generate a public URL to share the CV

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript + Vite + Tailwind CSS |
| Canvas Editor | @dnd-kit + custom (resize, inline edit, grouping, undo/redo) |
| Agent UI Protocol | A2UI (`@a2ui/react` + `@a2ui/web_core`) |
| LLM | z-ai/glm-5.1 |
| Backend | Python FastAPI |
| Database | PostgreSQL |
| Auth | Full user accounts |

---

## State Model (JSON Schema Concept)

```jsonc
{
  "id": "cv-project-uuid",
  "userId": "user-uuid",
  "version": 1,
  "canvas": {
    "pageSize": "A4",
    "margins": { "top": 20, "right": 20, "bottom": 20, "left": 20 },
    "theme": {
      "primaryColor": "#2563eb",
      "fontFamily": "Inter",
      "headingColor": "#1e293b",
      "bodyColor": "#475569"
    }
  },
  "components": [
    {
      "id": "comp-1",
      "type": "Header",
      "group": "header-group",
      "position": { "x": 0, "y": 0 },
      "size": { "width": "100%", "height": "auto" },
      "style": { "fontSize": 24, "fontWeight": "bold", "color": "#1e293b" },
      "content": {
        "name": "John Doe",
        "title": "Senior Software Engineer",
        "photo": "url-or-null",
        "contact": { "email": "...", "phone": "...", "linkedin": "...", "website": "..." }
      },
      "children": []
    },
    {
      "id": "comp-2",
      "type": "Section",
      "group": "experience-group",
      "position": { "x": 0, "y": 120 },
      "size": { "width": "100%", "height": "auto" },
      "style": {},
      "content": { "title": "Work Experience", "items": [...] }
    }
  ],
  "groups": [
    { "id": "header-group", "label": "Header", "componentIds": ["comp-1"] },
    { "id": "experience-group", "label": "Experience", "componentIds": ["comp-2"] }
  ],
  "pages": [
    { "pageNumber": 1, "componentIds": ["comp-1", "comp-2", "comp-3"] },
    { "pageNumber": 2, "componentIds": ["comp-4", "comp-5"] }
  ],
  "formData": { ... },        // original structured form data
  "a2uiSurface": { ... }      // raw A2UI surface state
}
```

---

## File Structure (Proposed)

```
cv-builder/
├── client/                    # React + Vite + Tailwind
│   ├── src/
│   │   ├── components/
│   │   │   ├── canvas/        # WYSIWYG canvas (dnd-kit, resize, inline edit)
│   │   │   ├── editor/        # Left panel: component tree
│   │   │   ├── chat/          # Agent chat interface
│   │   │   ├── form/          # Structured CV data form
│   │   │   ├── toolbar/       # Style toolbar, component library sidebar
│   │   │   └── layout/        # App shell, split view
│   │   ├── hooks/             # Custom React hooks
│   │   ├── state/             # JSON state management (zustand or similar)
│   │   ├── a2ui/              # A2UI renderer integration
│   │   ├── lib/               # PDF export, utils
│   │   └── types/             # TypeScript types
│   └── ...
├── server/                    # FastAPI + PostgreSQL
│   ├── app/
│   │   ├── agents/            # Multi-agent system
│   │   │   ├── orchestrator.py
│   │   │   ├── layout_agent.py
│   │   │   ├── content_agent.py
│   │   │   ├── style_agent.py
│   │   │   ├── ats_agent.py
│   │   │   └── ingestion_agent.py
│   │   ├── api/               # REST endpoints
│   │   ├── models/            # DB models
│   │   ├── services/          # Business logic
│   │   └── core/              # Config, auth, DB connection
│   └── ...
└── SPEC.md
