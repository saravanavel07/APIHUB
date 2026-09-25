"""
Random Quote Router
"""

from fastapi import APIRouter, HTTPException
from backend.services.api_client import api_client
from backend.services.monitoring import monitoring_service

router = APIRouter(prefix="/api", tags=["Quote"])

@router.get("/quote")
async def get_random_quote():
    endpoints = [
        ("https://dummyjson.com/quotes/random", lambda d: (d.get("quote"), d.get("author"))),
        ("https://zenquotes.io/api/random", lambda d: (d[0].get("q"), d[0].get("a"))),
    ]

    for url, mapper in endpoints:
        try:
            res, ms = await api_client.get(url)
            if res.status_code == 200:
                quote_text, author = mapper(res.json())
                if quote_text and author:
                    monitoring_service.record_request("/api/quote", ms, 200)
                    return {
                        "quote": quote_text,
                        "author": author,
                        "status": "ONLINE",
                        "statusCode": 200,
                        "latencyMs": ms,
                        "provider": "Quote Engine",
                    }
        except Exception:
            continue

    monitoring_service.record_request("/api/quote", 0, 503)
    raise HTTPException(status_code=503, detail="Quote services temporarily unreachable")
