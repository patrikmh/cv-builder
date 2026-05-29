"""Base agent class for the multi-agent system."""

from __future__ import annotations
from abc import ABC, abstractmethod
from typing import Any
import asyncio
import json
import logging
import re
import httpx
from app.config import get_settings

logger = logging.getLogger(__name__)

settings = get_settings()

COMPONENT_SCHEMA_GUIDE = """## CV Component Schema

Each component in the `components` dict has this structure:
{
  "id": "comp-XXXX",           // unique ID, use format "comp-" + 4 random hex chars
  "type": "<TYPE>",            // one of the types below
  "position": {"x": 0, "y": 0},
  "size": {"width": "100%", "height": "auto"},
  "style": {},                 // SEE FULL STYLE REFERENCE BELOW — rich typography, spacing, borders, backgrounds
  "content": { ... },          // type-specific, see below
  "children": [],              // child component IDs
  "locked": false,
  "visible": true
}

### Component types and their content:

1. **header** — { "name": "John Doe", "title": "Software Engineer", "photo": "<optional URL>", "contact": { "email": "...", "phone": "...", "linkedin": "...", "website": "...", "location": "..." } }
2. **section** — { "title": "Work Experience" }
3. **text** — { "text": "Some body text", "variant": "body" }
4. **experience-item** — { "role": "Job Title", "company": "Company", "startDate": "2020", "endDate": "2023", "current": false, "bullets": ["Achievement 1", "Achievement 2"], "location": "City" }
5. **education-item** — { "degree": "BSc Computer Science", "school": "University", "year": "2016-2020", "honors": "Cum Laude", "gpa": "3.8" }
6. **skill-list** — { "title": "Skills", "skills": [{"name": "Python", "level": 5}, {"name": "React", "level": 4}] }
7. **project-item** — { "name": "Project Name", "description": "Description", "url": "https://...", "technologies": ["React", "Node"] }
8. **certification-item** — { "name": "AWS Certified", "issuer": "Amazon", "date": "2022" }
9. **language-item** — { "name": "English", "proficiency": "Native" | "Fluent" | "Advanced" | "Intermediate" | "Basic" }
10. **reference-item** — { "name": "Jane Smith", "title": "Manager", "company": "Acme", "contact": "jane@acme.com" }
11. **divider** — { "style": "solid" | "dashed" | "dotted", "thickness": 1, "color": "#e5e7eb" }
12. **spacer** — { "height": 16 }
13. **image** — { "src": "<url>", "alt": "Photo", "width": "120px", "height": "120px", "borderRadius": "50%", "objectFit": "cover" }
14. **columns** — { "count": 2 | 3, "gap": 24 } — A horizontal multi-column container. Its `children` array holds `column` component IDs. Each column is a flex child that renders its own children vertically.
15. **column** — { } — A vertical flex container inside a `columns` parent. Its `children` array holds regular content component IDs.
16. **row** — { "gap": 16, "alignItems": "stretch" | "center" | "flex-start" | "flex-end", "justifyContent": "flex-start" | "center" | "flex-end" | "space-between" } — A horizontal flex container for side-by-side components. Its `children` array holds any component IDs that should appear next to each other.
17. **spacer** — { "height": 16 }

### FULL Style object reference (ALL properties are optional — use what you need):

**Typography:**
  fontSize: number (8-64, default 14)
  fontWeight: "100" | "200" | "300" | "normal" | "500" | "600" | "bold" | "800" | "900"
  fontStyle: "normal" | "italic"
  fontFamily: string (e.g. "Inter, system-ui, sans-serif", "Georgia, Cambria, serif", "Helvetica Neue, Arial, sans-serif", "Courier New, monospace")
  color: hex string (e.g. "#1e293b")
  textAlign: "left" | "center" | "right" | "justify"
  lineHeight: number (1.0-2.5, default 1.5)
  letterSpacing: number (0-10, in px)
  textTransform: "none" | "uppercase" | "lowercase" | "capitalize"
  textDecoration: "none" | "underline" | "line-through"

**Background:**
  backgroundColor: hex string (e.g. "#ffffff", "#111827", "#f59e0b")
  opacity: number (0.0-1.0)

**Spacing (all in px):**
  marginTop, marginBottom, marginLeft, marginRight: number
  paddingTop, paddingBottom, paddingLeft, paddingRight: number

**Border:**
  borderWidth: number (0-8)
  borderStyle: "none" | "solid" | "dashed" | "dotted" | "double"
  borderColor: hex string
  borderRadius: number (0-50, or 9999 for pill/fully rounded)

**Layout:**
  width: number (px) or "100%"
  height: number (px) or "auto"

### Theme properties (set via theme in state_update):
{
  "primaryColor": "#2563eb",       // section dividers, accent elements, primary buttons
  "secondaryColor": "#64748b",    // secondary text, subtle elements, dates
  "headingColor": "#1e293b",      // heading text color (name, section titles, job titles)
  "bodyColor": "#475569",         // body text color (paragraphs, bullet text)
  "accentColor": "#0ea5e9",       // highlights, badges, secondary accents
  "fontFamily": "Inter, system-ui, sans-serif",
  "headingFont": "Inter, system-ui, sans-serif",
  "fontSize": 14,
  "lineHeight": 1.5,
  "margins": {"top": 20, "right": 20, "bottom": 20, "left": 20},
  "backgroundColor": "#ffffff",    // page background (use for dark themes!)
  "backgroundImage": "https://...", // optional background image URL
  "backgroundGradient": "linear-gradient(...)", // optional page gradient
  "headerBackgroundColor": "#f59e0b", // header bar background (color band behind header)
  "headerTextColor": "#111827",      // text color inside header bar
  "sectionDividerColor": "#2563eb",  // section title underline/accent color
  "sidebarColor": "#065f46",         // sidebar background for 2-column layouts
  "sidebarWidth": "35%",             // sidebar width (25%, 30%, 35%, 40%, 50%)
  "borderColor": "#e2e8f0",          // general border color
  "linkColor": "#2563eb"             // link text color (URLs, email)
}

### Layout containers guide:
- Use **columns** + **column** for multi-column layouts (e.g., sidebar layout with 35% left + 65% right)
- Use **row** for horizontal groups of components (e.g., name + contact info side by side)
- Container children must be created as separate components and referenced by ID in the parent's `children` array
- Always include ALL child components in the `components` dict, even though they are NOT in `componentOrder`

### Example — a complete CV with header, summary, experience:
{
  "components": {
    "comp-a1b2": {
      "id": "comp-a1b2", "type": "header", "position": {"x":0,"y":0}, "size": {"width":"100%","height":"auto"},
      "style": {"textAlign":"center"}, "content": {"name":"Jane Doe","title":"Product Designer","contact":{"email":"jane@example.com","location":"Stockholm"}}, "children": [], "locked": false, "visible": true
    },
    "comp-c3d4": {
      "id": "comp-c3d4", "type": "section", "position": {"x":0,"y":0}, "size": {"width":"100%","height":"auto"},
      "style": {"fontSize":18,"fontWeight":"bold","marginTop":16,"marginBottom":8,"color":"#2563eb"}, "content": {"title":"Professional Summary"}, "children": [], "locked": false, "visible": true
    },
    "comp-e5f6": {
      "id": "comp-e5f6", "type": "text", "position": {"x":0,"y":0}, "size": {"width":"100%","height":"auto"},
      "style": {}, "content": {"text":"Experienced product designer with 8 years in user-centered design."}, "children": [], "locked": false, "visible": true
    }
  },
  "componentOrder": ["comp-a1b2", "comp-c3d4", "comp-e5f6"]
}
"""


def extract_json(text: str) -> dict | None:
    """Extract JSON from LLM response, handling markdown code fences and surrounding text."""
    # Try direct parse first
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    # Try extracting from ```json ... ``` code fence
    match = re.search(r'```(?:json)?\s*\n?(.*?)\n?\s*```', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1).strip())
        except json.JSONDecodeError:
            pass

    # Try finding first { ... } block
    match = re.search(r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}', text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            pass

    # Try finding the outermost balanced braces
    depth = 0
    start = -1
    for i, ch in enumerate(text):
        if ch == '{':
            if depth == 0:
                start = i
            depth += 1
        elif ch == '}':
            depth -= 1
            if depth == 0 and start >= 0:
                try:
                    return json.loads(text[start:i+1])
                except json.JSONDecodeError:
                    start = -1
    return None


class AgentResponse:
    """Structured response from an agent."""

    def __init__(self, message: str, state_update: dict[str, Any] | None = None):
        self.message = message
        self.state_update = state_update or {}

    def to_dict(self) -> dict[str, Any]:
        return {
            "message": self.message,
            "state_update": self.state_update,
        }


class BaseAgent(ABC):
    """Base class for all CV builder agents."""

    name: str = "base"
    description: str = ""
    system_prompt: str = ""

    def __init__(self):
        self.api_key = settings.llm_api_key
        self.api_base = settings.llm_api_base
        self.model = settings.llm_model

    @abstractmethod
    async def process(self, message: str, current_state: dict[str, Any]) -> AgentResponse:
        """Process a user message and return a response with optional state update."""
        ...

    async def call_llm(self, messages: list[dict[str, str]], temperature: float | None = None) -> str:
        """Call the OpenAI API with retry and exponential backoff."""
        if not self.api_key:
            return self._mock_response()

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        payload = {
            "model": self.model,
            "messages": messages,
            "max_completion_tokens": settings.agent_max_tokens,
        }

        max_retries = 5
        base_delay = 1.0  # seconds

        async with httpx.AsyncClient(timeout=90.0) as client:
            for attempt in range(max_retries):
                try:
                    response = await client.post(
                        f"{self.api_base}/chat/completions",
                        headers=headers,
                        json=payload,
                    )

                    if response.status_code == 429:
                        retry_after = response.headers.get("retry-after")
                        delay = float(retry_after) if retry_after else base_delay * (2 ** attempt)
                        logger.warning(f"Rate limited (429), retry {attempt + 1}/{max_retries} in {delay:.1f}s")
                        await asyncio.sleep(delay)
                        continue

                    response.raise_for_status()
                    data = response.json()
                    return data["choices"][0]["message"]["content"]

                except httpx.HTTPStatusError as e:
                    if e.response.status_code in (429, 502, 503, 504):
                        delay = base_delay * (2 ** attempt)
                        logger.warning(f"Server error {e.response.status_code}, retry {attempt + 1}/{max_retries} in {delay:.1f}s")
                        await asyncio.sleep(delay)
                        continue
                    return f"Error calling LLM: {str(e)}"
                except httpx.HTTPError as e:
                    return f"Error calling LLM: {str(e)}"

        return "Error: LLM rate limit exceeded after multiple retries. Please try again in a moment."

    def _mock_response(self) -> str:
        """Return a mock response when no API key is configured."""
        return json.dumps({"message": "I'd help you with that, but no API key is configured. Set CV_LLM_API_KEY in your .env file.", "state_update": {}})

    def build_system_prompt(self, current_state: dict[str, Any]) -> str:
        """Build the system prompt with current state context."""
        components = current_state.get("components", {})
        component_order = current_state.get("componentOrder", [])

        # Build a compact list of existing components
        existing_parts = []
        for cid in component_order:
            comp = components.get(cid, {})
            ctype = comp.get("type", "?")
            content = comp.get("content", {})
            if ctype == "header":
                existing_parts.append(f'  {cid}: header — "{content.get("name", "")}", {content.get("title", "")}')
            elif ctype == "section":
                existing_parts.append(f'  {cid}: section — "{content.get("title", "")}"')
            elif ctype == "text":
                existing_parts.append(f'  {cid}: text — "{str(content.get("text", ""))[:80]}"')
            elif ctype == "experience-item":
                existing_parts.append(f'  {cid}: experience — {content.get("role", "")} @ {content.get("company", "")}')
            elif ctype == "education-item":
                existing_parts.append(f'  {cid}: education — {content.get("degree", "")} @ {content.get("school", "")}')
            elif ctype == "skill-list":
                existing_parts.append(f'  {cid}: skill-list — "{content.get("title", "")}"')
            else:
                existing_parts.append(f'  {cid}: {ctype}')

        existing_summary = "\n".join(existing_parts) if existing_parts else "  (empty — no components yet)"

        theme = current_state.get("theme", {})
        form_data = current_state.get("formData", {})

        # Build form data summary
        form_parts = []
        header = form_data.get("header", {})
        if header.get("name"):
            form_parts.append(f"Name: {header['name']}")
        if header.get("title"):
            form_parts.append(f"Title: {header['title']}")
        if header.get("email"):
            form_parts.append(f"Email: {header['email']}")
        if header.get("phone"):
            form_parts.append(f"Phone: {header['phone']}")
        if header.get("location"):
            form_parts.append(f"Location: {header['location']}")

        summary = form_data.get("summary", "")
        if summary:
            form_parts.append(f"Summary: {summary}")

        for i, exp in enumerate(form_data.get("experience", [])):
            if exp.get("role") or exp.get("company"):
                form_parts.append(f"Experience {i+1}: {exp.get('role', '')} @ {exp.get('company', '')}")

        for i, edu in enumerate(form_data.get("education", [])):
            if edu.get("degree") or edu.get("school"):
                form_parts.append(f"Education {i+1}: {edu.get('degree', '')} @ {edu.get('school', '')}")

        for i, sk in enumerate(form_data.get("skills", [])):
            if sk.get("name"):
                form_parts.append(f"Skill: {sk['name']}")

        for i, lang in enumerate(form_data.get("languages", [])):
            if lang.get("name"):
                form_parts.append(f"Language: {lang['name']} ({lang.get('proficiency', '')})")

        form_summary = "\n".join(form_parts) if form_parts else "  (no form data filled in)"

        return f"""{self.system_prompt}

{COMPONENT_SCHEMA_GUIDE}

## Current CV State

### Existing components (in order):
{existing_summary}

### Theme:
- Name: {theme.get('name', 'default')}
- Primary: {theme.get('primaryColor', '#1f2937')}, Heading: {theme.get('headingColor', '#111827')}
- Font: {theme.get('fontFamily', 'Inter')}

### Form Data from user:
{form_summary}

## INSTRUCTIONS

You MUST respond with ONLY a JSON object (no markdown, no code fences, no extra text):
{{
  "message": "Human-readable explanation of what you did",
  "state_update": {{
    "components": {{ ... }},
    "componentOrder": ["comp-xxxx", ...]
  }}
}}

Rules:
- When creating NEW components, generate unique IDs like "comp-a1b2", "comp-c3d4", etc.
- ALWAYS include BOTH "components" and "componentOrder" in state_update when adding/modifying components
- Include ALL existing components that should remain (merge new with existing)
- To DELETE a component, omit it from components and componentOrder
- To REORDER, change the componentOrder array
- If you only need to change theme, include just "theme" in state_update
- If no state changes needed, set state_update to {{}}"""
