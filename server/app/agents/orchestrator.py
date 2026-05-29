"""Orchestrator Agent — coordinates the multi-agent team."""

from __future__ import annotations
from typing import Any
from .base import BaseAgent, AgentResponse, extract_json
from .layout_agent import LayoutAgent
from .content_agent import ContentAgent
from .style_agent import StyleAgent
from .ats_agent import ATSAgent
from .ingestion_agent import IngestionAgent


class OrchestratorAgent(BaseAgent):
    name = "orchestrator"
    description = "Coordinates the agent team and handles user chat"
    system_prompt = """You are the CV Builder Orchestrator Agent. You coordinate a team of specialized agents to help users create professional CVs/resumes.

Your team:
- Layout Agent: Decides CV structure, section placement, page breaks, column layouts
- Content Agent: Writes and optimizes section text, bullet points, summaries
- Style Agent: Applies themes, colors, typography, visual polish
- ATS Agent: Optimizes CV for Applicant Tracking Systems and job descriptions
- Ingestion Agent: Fetches data from URLs and files, extracts structured CV info

When a user asks for help:
1. Understand their intent (layout change? content improvement? style? job tailoring?)
2. If the request is simple, handle it directly by generating appropriate state updates
3. If complex, delegate to the appropriate specialist

IMPORTANT: When a user asks to "create a CV", "build my CV", "generate components", or says their canvas is empty:
- Generate ALL the components needed for a complete CV based on any form data provided
- Include header, sections, text content, etc.
- Always return both "components" and "component_order" in state_update

Always respond with ONLY valid JSON as specified. Be helpful, concise, and professional."""

    def __init__(self):
        super().__init__()
        self._agents = {
            "layout": LayoutAgent(),
            "content": ContentAgent(),
            "style": StyleAgent(),
            "ats": ATSAgent(),
            "ingestion": IngestionAgent(),
        }

    async def process(self, message: str, current_state: dict[str, Any]) -> AgentResponse:
        """Route the message to the appropriate agent."""
        # Determine which agent to use based on message content
        agent_name = self._route_message(message)

        if agent_name == "orchestrator":
            # Handle directly with LLM
            messages = [
                {"role": "system", "content": self.build_system_prompt(current_state)},
                {"role": "user", "content": message},
            ]

            raw_response = await self.call_llm(messages)

            parsed = extract_json(raw_response)
            if parsed:
                return AgentResponse(
                    message=parsed.get("message", "CV updated."),
                    state_update=parsed.get("state_update", {}),
                )
            # If JSON extraction failed, return as plain message
            return AgentResponse(message=raw_response)

        # Delegate to specialist agent
        agent = self._agents.get(agent_name)
        if agent:
            response = await agent.process(message, current_state)
            response.state_update["_agent_used"] = agent_name
            return response

        return AgentResponse(message="I'm not sure how to help with that. Try asking about layout, content, styling, job optimization, or data import.")

    async def delegate_to(self, agent_name: str, message: str, current_state: dict[str, Any]) -> AgentResponse:
        """Delegate directly to a named agent (content, style, layout, ats, ingestion)."""
        agent = self._agents.get(agent_name)
        if agent:
            response = await agent.process(message, current_state)
            response.state_update["_agent_used"] = agent_name
            return response
        # Fallback to self
        return await self.process(message, current_state)

    def _route_message(self, message: str) -> str:
        """Route messages to appropriate agents."""
        msg_lower = message.lower()

        # Check for CV creation requests — always handle via orchestrator
        creation_keywords = ["create", "build", "generate", "make", "start", "add", "new cv", "my cv", "blank", "empty"]
        if any(kw in msg_lower for kw in creation_keywords):
            # If it's also about style, route to style agent
            style_words = ["color", "font", "theme", "look", "design", "beautiful"]
            if any(kw in msg_lower for kw in style_words):
                return "style"
            # Otherwise orchestrator handles creation directly
            return "orchestrator"

        layout_keywords = ["layout", "structure", "column", "arrange", "reorder", "move section", "organize", "page break"]
        content_keywords = ["write", "improve", "text", "bullet", "summary", "description", "wording", "rewrite", "content", "better"]
        style_keywords = ["color", "font", "style", "theme", "look", "design", "bold", "italic", "size", "beautiful", "modern"]
        ats_keywords = ["ats", "job", "keyword", "tailor", "optimize", "application", "posting", "description", "position"]
        ingestion_keywords = ["linkedin", "github", "import", "fetch", "scrape", "url", "load profile", "portfolio", "website", "extract"]

        scores = {
            "layout": sum(1 for kw in layout_keywords if kw in msg_lower),
            "content": sum(1 for kw in content_keywords if kw in msg_lower),
            "style": sum(1 for kw in style_keywords if kw in msg_lower),
            "ats": sum(1 for kw in ats_keywords if kw in msg_lower),
            "ingestion": sum(1 for kw in ingestion_keywords if kw in msg_lower),
        }

        best = max(scores, key=scores.get)
        if scores[best] == 0:
            return "orchestrator"
        return best
