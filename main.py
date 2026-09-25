"""
API HUB — Main FastAPI Application
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
from typing import Optional, Dict, Any

from backend.config import settings
from backend.services.monitoring import monitoring_service
from backend.services.api_client import api_client
from backend.api import weather, nasa, github, jsonplaceholder, currency, news, quotes

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="One Hub. Every API. Live Data. A developer-focused API integration, testing, and live monitoring gateway.",
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(weather.router)
app.include_router(nasa.router)
app.include_router(github.router)
app.include_router(jsonplaceholder.router)
app.include_router(currency.router)
app.include_router(news.router)
app.include_router(quotes.router)

class TesterRequest(BaseModel):
    method: str = "GET"
    url: str
    headers: Optional[Dict[str, str]] = None
    body: Optional[Any] = None

@app.get("/api/health", tags=["System"])
async def health_check():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "metrics": monitoring_service.get_metrics(),
    }

@app.get("/api/metrics", tags=["System"])
async def get_metrics():
    return monitoring_service.get_metrics()

@app.post("/api/tester", tags=["Developer Tester"])
async def proxy_tester_request(req: TesterRequest):
    method = req.method.upper()
    if method not in ["GET", "POST", "PUT", "DELETE"]:
        raise HTTPException(status_code=400, detail="Method not allowed")

    url = str(req.url)
    if "169.254.169.254" in url or "metadata.google.internal" in url:
        raise HTTPException(status_code=403, detail="Internal metadata endpoints prohibited")

    headers = req.headers or {}
    headers.setdefault("User-Agent", "API-Hub-Tester/1.0")

    if method in ["POST", "PUT"]:
        res, ms = await api_client.post(url, json_data=req.body, headers=headers)
    else:
        res, ms = await api_client.get(url, headers=headers)

    monitoring_service.record_request(f"TEST {method}", ms, res.status_code)

    try:
        data = res.json()
    except Exception:
        data = res.text

    return {
        "status": res.status_code,
        "ok": res.is_success,
        "latencyMs": ms,
        "headers": dict(res.headers),
        "data": data,
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=settings.PORT, reload=True)
