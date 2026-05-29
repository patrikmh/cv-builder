# CV Builder

AI-powered CV/resume builder with a multi-agent team and WYSIWYG canvas editor.

## Quick Start

### Client (React + Vite)

```bash
cd client
npm install
npm run dev
```

Opens at http://localhost:3000

### Server (FastAPI)

```bash
cd server
pip install -r requirements.txt
cp .env.example .env  # Add your z.ai API key
uvicorn main:app --reload --port 8000
```

API at http://localhost:8000, Docs at http://localhost:8000/docs

## Architecture

- **Client**: React + TypeScript + Vite + Tailwind + @dnd-kit
- **Canvas**: WYSIWYG editor with drag-and-drop, inline editing, style toolbar
- **State**: Single JSON state object managed by Zustand with undo/redo
- **Agents**: Multi-agent team (Orchestrator, Layout, Content, Style, ATS) powered by z-ai/glm-5.1
- **Server**: Python FastAPI + PostgreSQL
- **PDF**: html2canvas + jsPDF export

## Agent Team

| Agent | Role |
|---|---|
| Orchestrator | Routes requests, coordinates team |
| Layout | CV structure, section placement |
| Content | Text writing, bullet optimization |
| Style | Themes, colors, typography |
| ATS | Job description matching, keyword optimization |

See [SPEC.md](SPEC.md) for the full specification.
# cv-builder
