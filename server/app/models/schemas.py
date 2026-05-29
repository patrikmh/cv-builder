"""Pydantic models for API requests/responses matching the client TypeScript types.

Client sends camelCase JSON; Pydantic models use camelCase field names
to match the TypeScript types exactly, with model_config to allow population.
"""

from __future__ import annotations
from pydantic import BaseModel, ConfigDict
from typing import Any


# ─── Canvas ───
class CanvasConfig(BaseModel):
    model_config = ConfigDict(extra="allow")
    pageSize: str = "A4"
    orientation: str = "portrait"
    scale: float = 1.0


# ─── Theme ───
class CVTheme(BaseModel):
    model_config = ConfigDict(extra="allow")
    id: str = "professional-blue"
    name: str = "Professional Blue"
    primaryColor: str = "#2563eb"
    secondaryColor: str = "#64748b"
    headingColor: str = "#1e293b"
    bodyColor: str = "#475569"
    accentColor: str = "#0ea5e9"
    fontFamily: str = "Inter, system-ui, sans-serif"
    headingFont: str = "Inter, system-ui, sans-serif"
    fontSize: int = 14
    lineHeight: float = 1.5
    margins: dict[str, int] = {"top": 20, "right": 20, "bottom": 20, "left": 20}
    backgroundColor: str | None = None
    backgroundImage: str | None = None
    backgroundGradient: str | None = None
    sidebarColor: str | None = None
    sidebarWidth: str | None = None
    borderColor: str | None = None
    linkColor: str | None = None
    sectionDividerColor: str | None = None
    headerBackgroundColor: str | None = None
    headerTextColor: str | None = None


# ─── Component ───
class CVComponent(BaseModel):
    model_config = ConfigDict(extra="allow")
    id: str
    type: str
    groupId: str | None = None
    position: dict[str, Any] = {"x": 0, "y": 0}
    size: dict[str, Any] = {"width": "100%", "height": "auto"}
    style: dict[str, Any] = {}
    content: dict[str, Any] = {}
    children: list[str] = []
    locked: bool = False
    visible: bool = True


# ─── Project State ───
class CVProjectState(BaseModel):
    model_config = ConfigDict(extra="allow")
    id: str
    name: str = "Untitled CV"
    version: int = 1
    canvas: CanvasConfig = CanvasConfig()
    theme: CVTheme = CVTheme()
    components: dict[str, CVComponent] = {}
    componentOrder: list[str] = []
    groups: dict[str, Any] = {}
    pages: list[dict[str, Any]] = [{"pageNumber": 1, "componentIds": []}]
    formData: dict[str, Any] = {}
    a2uiSurface: dict[str, Any] | None = None


# ─── Chat Request / Response ───
class ChatRequest(BaseModel):
    message: str
    current_state: CVProjectState
    target_agent: str | None = None


class ChatResponse(BaseModel):
    message: str
    state_update: dict[str, Any] = {}
    agent_used: str = "orchestrator"


# ─── Project CRUD ───
class ProjectCreate(BaseModel):
    name: str = "Untitled CV"
    initial_state: CVProjectState | None = None


class ProjectResponse(BaseModel):
    id: str
    name: str
    state: CVProjectState
    created_at: str
    updated_at: str


class ProjectListResponse(BaseModel):
    projects: list[ProjectResponse]
