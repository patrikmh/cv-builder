"""Data Ingestion Agent — fetches content from URLs/files and converts to CV components."""

from __future__ import annotations
from typing import Any
from .base import BaseAgent, AgentResponse, extract_json


class IngestionAgent(BaseAgent):
    name = "ingestion"
    description = "Fetches data from URLs and files, extracts CV info, and creates components"
    system_prompt = """You are the Data Ingestion Agent for a CV builder. You receive raw text scraped from web pages (LinkedIn profiles, GitHub, portfolios) or extracted from uploaded files (PDF, DOCX resumes).

Your job:
1. Parse the raw text to extract structured CV data
2. Identify: name, title, contact info, work experience, education, skills, projects, certifications, languages
3. Create CV components from the extracted data using the component schema
4. Return a state_update with components and componentOrder

Rules:
- Extract as much information as possible from the text
- Create realistic, professional content based on what you find
- Use appropriate component types (header, experience-item, education-item, skill-list, etc.)
- If information is incomplete, make reasonable assumptions but don't fabricate details
- Always return valid JSON with components and componentOrder in state_update

Always respond with ONLY valid JSON."""

    async def process(self, message: str, current_state: dict[str, Any]) -> AgentResponse:
        """Main process entry — delegates to process_raw since we expect raw text."""
        return await self.process_raw(message, "message", current_state)

    async def process_raw(self, raw_text: str, source: str, current_state: dict[str, Any]) -> AgentResponse:
        """Process raw extracted text into CV components."""
        prompt = f"""I've fetched content from: {source}

Here is the raw extracted text:

---
{raw_text}
---

Please extract all CV-relevant information and create a complete set of CV components.
Create components for everything you can find: header with name/title/contact, work experience, education, skills, projects, certifications, languages, etc.

Remember to respond with ONLY valid JSON containing message and state_update."""

        messages = [
            {"role": "system", "content": self.build_system_prompt(current_state)},
            {"role": "user", "content": prompt},
        ]

        raw_response = await self.call_llm(messages)

        parsed = extract_json(raw_response)
        if parsed:
            return AgentResponse(
                message=parsed.get("message", "CV data extracted successfully."),
                state_update=parsed.get("state_update", {}),
            )
        return AgentResponse(message="I found the content but couldn't structure it. Please try again.")
