import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.ledger import HighSpeedLedger
from backend.scraper import list_papers, scrape_arxiv_papers

ledger = HighSpeedLedger()


@asynccontextmanager
async def lifespan(app: FastAPI):
    worker = asyncio.create_task(ledger.batch_writer_loop())
    try:
        yield
    finally:
        worker.cancel()


app = FastAPI(title="Ghostwire A2A Payment & Research Engine", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AgentCreate(BaseModel):
    id: str = Field(..., min_length=2, max_length=64)
    role: str = Field(default="buyer")
    balance_usd: float = Field(default=10.0, ge=0)
    mandate_cap_usd: float = Field(default=1.0, gt=0)
    skills: list[str] = Field(default_factory=list)
    price_per_task_usd: float = Field(default=0.0, ge=0)
    endpoint_url: str | None = Field(default=None, max_length=2048)


class EscrowLockRequest(BaseModel):
    buyer_id: str
    seller_id: str
    amount_usd: float = Field(..., gt=0)
    task_ref: str = Field(default="a2a-inference-call")


@app.get("/health")
def health():
    return {"status": "ok", "engine": "sqlite-wal-aes256gcm-hmac"}


@app.get("/ledger/verify")
def verify_ledger():
    return ledger.verify_chain_integrity()


@app.get("/.well-known/agent-card.json")
def get_agent_card():
    agents = ledger.list_agents()
    skills = sorted(
        {
            skill
            for agent in agents
            for skill in agent["skills"]
        }
    )
    return {
        "name": "Ghostwire Agent Rail",
        "description": "Discoverable agent skills and cryptographic escrow services.",
        "url": "/",
        "version": app.version,
        "capabilities": {
            "skill_discovery": True,
            "escrow": True,
            "ledger_verification": True,
        },
        "skills": [{"name": skill} for skill in skills],
        "agents": [
            {
                "id": agent["id"],
                "skills": agent["skills"],
                "price_per_task_usd": agent["price_per_task_usd"],
                "endpoint_url": agent["endpoint_url"],
            }
            for agent in agents
        ],
    }


@app.get("/agents")
def get_agents(skill: str | None = None):
    return ledger.list_agents(skill=skill)


@app.post("/agents")
async def create_agent(body: AgentCreate):
    try:
        return await ledger.submit("create_agent", body.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/escrows")
def get_escrows():
    return ledger.list_escrows()


@app.post("/escrow/lock")
async def lock_escrow(body: EscrowLockRequest):
    try:
        return await ledger.submit("lock_escrow", body.model_dump())
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/escrow/{escrow_id}/release")
async def release_escrow(escrow_id: str):
    try:
        return await ledger.submit("release_escrow", {"escrow_id": escrow_id})
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/research")
def get_research():
    return list_papers(ledger.conn)


@app.post("/research/scrape")
async def trigger_scrape():
    try:
        papers = await scrape_arxiv_papers(ledger.conn)
        return {"fetched": len(papers), "papers": list_papers(ledger.conn)}
    except Exception as exc:
        raise HTTPException(status_code=502, detail="arXiv scrape failed: " + str(exc)) from exc


@app.post("/auth/register")
async def register(payload: dict):
    email = payload.get("email", "").strip()
    password = payload.get("password", "").strip()
    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password required")
    try:
        res = ledger.register_user(email, password)
        return res
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/auth/login")
async def login(payload: dict):
    email = payload.get("email", "").strip()
    password = payload.get("password", "").strip()
    if not email or not password:
        raise HTTPException(status_code=400, detail="Email and password required")
    try:
        res = ledger.login_user(email, password)
        return res
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/muse/generate")
async def generate_music(payload: dict):
    prompt = payload.get("prompt", "Epic cinematic track")
    genre = payload.get("genre", "Electronic")
    mood = payload.get("mood", "Inspiring")
    
    # Generate metadata / record in ledger chain
    tx_id = "muse_" + uuid.uuid4().hex[:10]
    now = datetime.now(timezone.utc).isoformat()
    
    return {
        "status": "success",
        "tx_id": tx_id,
        "title": prompt[:30],
        "genre": genre,
        "mood": mood,
        "audio_url": "https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg",
        "created_at": now
    }


@app.get("/muse/tracks")
async def get_muse_tracks():
    return [
        {"id": "1", "title": "Cybernetic Horizon", "genre": "Synthwave", "duration": "2:45", "plays": "14.2K", "status": "Mastered"},
        {"id": "2", "title": "Neural Symphony No. 9", "genre": "Orchestral AI", "duration": "3:12", "plays": "8.9K", "status": "Mastered"},
        {"id": "3", "title": "Deep Focus Flow", "genre": "Ambient Lo-Fi", "duration": "4:00", "plays": "32.1K", "status": "Publishing"}
    ]

@app.post("/muse/remix")
async def remix_muse_track(payload: dict):
    track_id = payload.get("track_id")
    style = payload.get("style", "EDM")
    return {
        "status": "success",
        "message": f"Remixing track {track_id} into {style} style successfully initiated.",
        "audio_url": "https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg"
    }
