"""API routes for the CV Builder backend."""

from fastapi import APIRouter, HTTPException, UploadFile, File
from app.models.schemas import ChatRequest, ChatResponse
from app.agents.orchestrator import OrchestratorAgent
from app.services.browser_fetcher import fetch_url, format_fetch_result
from app.services.file_extractor import extract_file, format_extract_result

router = APIRouter()

# Lazy-init the agent
_agent: OrchestratorAgent | None = None


def get_agent() -> OrchestratorAgent:
    global _agent
    if _agent is None:
        _agent = OrchestratorAgent()
    return _agent


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Process a chat message through the agent team and return response + state update."""
    agent = get_agent()

    try:
        state_dict = request.current_state.model_dump()

        # If a specific agent is targeted, route directly to it
        target = request.target_agent
        if target and target != "orchestrator":
            response = await agent.delegate_to(target, request.message, state_dict)
            agent_used = target
        else:
            response = await agent.process(request.message, state_dict)
            agent_used = response.state_update.pop("_agent_used", "orchestrator")

        return ChatResponse(
            message=response.message,
            state_update=response.state_update,
            agent_used=agent_used,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent error: {str(e)}")


@router.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "ok", "service": "cv-builder-api"}


@router.post("/generate")
async def generate_cv(request: ChatRequest):
    """Generate a complete CV from form data using the agent team."""
    agent = get_agent()

    form_data = request.current_state.formData
    if not form_data.get("header", {}).get("name"):
        raise HTTPException(status_code=400, detail="Form data must include at least a name")

    message = f"""Generate a complete professional CV from this form data:
{request.message}

Form data provided. Create components for: header, summary, experience, education, skills, and any other filled sections."""

    try:
        state_dict = request.current_state.model_dump()
        response = await agent.process(message, state_dict)

        return ChatResponse(
            message=response.message,
            state_update=response.state_update,
            agent_used="orchestrator",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Generation error: {str(e)}")


@router.post("/ingest/url")
async def ingest_url(request: ChatRequest):
    """Fetch a URL and extract structured CV data from it."""
    agent = get_agent()
    url = request.message.strip()

    # Validate URL
    if not url.startswith("http://") and not url.startswith("https://"):
        raise HTTPException(status_code=400, detail="Invalid URL. Must start with http:// or https://")

    try:
        # Fetch the URL
        result = await fetch_url(url)
        if not result.success:
            return ChatResponse(
                message=f"Failed to fetch {url}: {result.error}",
                state_update={},
                agent_used="ingestion",
            )

        # Format the result for the agent
        formatted = format_fetch_result(result)
        # Use the ingestion agent to process the raw text
        from app.agents.ingestion_agent import IngestionAgent
        ingestion_agent = IngestionAgent()
        state_dict = request.current_state.model_dump()
        response = await ingestion_agent.process_raw(formatted, url, state_dict)

        response.state_update["_agent_used"] = "ingestion"
        return ChatResponse(
            message=response.message,
            state_update=response.state_update,
            agent_used="ingestion",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ingestion error: {str(e)}")


@router.post("/ingest/file")
async def ingest_file(file: UploadFile = File(...)):
    """Upload a PDF/DOCX and extract structured CV data from it."""
    try:
        content = await file.read()
        result = await extract_file(content, filename=file.filename)

        if not result.success:
            return ChatResponse(
                message=f"Failed to extract {file.filename}: {result.error}",
                state_update={},
                agent_used="ingestion",
            )

        formatted = format_extract_result(result)
        from app.agents.ingestion_agent import IngestionAgent
        ingestion_agent = IngestionAgent()
        # Pass empty state since no current state is available for file uploads
        response = await ingestion_agent.process_raw(formatted, file.filename, {})

        response.state_update["_agent_used"] = "ingestion"
        return ChatResponse(
            message=response.message,
            state_update=response.state_update,
            agent_used="ingestion",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File ingestion error: {str(e)}")
