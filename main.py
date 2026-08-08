from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import RedirectResponse
from pydantic import BaseModel
from typing import List
from agent_engine import init_agent, get_agent_feed

app = FastAPI(title="Autonomous AI Creator - ABTalks Hackathon")

@app.get("/")
async def root():
    return RedirectResponse(url="/docs")

# --- Schemas ---
class Persona(BaseModel):
    name: str
    domain: str

class InitRequest(BaseModel):
    persona: Persona

class InitResponse(BaseModel):
    agentId: str

class Post(BaseModel):
    id: str
    createdAt: str
    text: str
    rationale: str
    sources: List[str]

class FeedResponse(BaseModel):
    posts: List[Post]

# --- Endpoints ---
@app.post("/api/agent/init", response_model=InitResponse)
async def initialize_agent(request: InitRequest):
    agent_id = init_agent(request.persona.name, request.persona.domain)
    return InitResponse(agentId=agent_id)

@app.get("/api/agent/feed", response_model=FeedResponse)
async def retrieve_feed(agentId: str = Query(..., description="The unique agent ID")):
    posts = await get_agent_feed(agentId)
    return FeedResponse(posts=posts)
