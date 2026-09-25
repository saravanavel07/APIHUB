"""
Developer News and Headlines Router
"""

from fastapi import APIRouter, HTTPException, Query
from backend.services.api_client import api_client
from backend.services.monitoring import monitoring_service
from backend.config import settings

router = APIRouter(prefix="/api", tags=["News"])

@router.get("/news")
async def get_tech_news(topic: str = Query("technology", description="News topic or tag")):
    try:
        tag = "programming" if topic == "technology" else topic
        url = f"https://dev.to/api/articles?tag={tag}&top=1&per_page=6"

        res, ms = await api_client.get(url)
        monitoring_service.record_request("/api/news", ms, res.status_code)

        if res.status_code != 200:
            raise HTTPException(status_code=res.status_code, detail="News provider error")

        articles_raw = res.json()
        articles = [
            {
                "title": a.get("title"),
                "source": "DEV Community",
                "publishedAt": a.get("published_at"),
                "url": a.get("url"),
                "author": a.get("user", {}).get("name", "Developer"),
                "description": a.get("description"),
            }
            for a in (articles_raw if isinstance(articles_raw, list) else [])
        ]

        return {
            "topic": topic,
            "articles": articles,
            "provider": "DEV Community Tech Feed",
            "status": "ONLINE",
            "statusCode": 200,
            "latencyMs": ms,
        }
    except HTTPException:
        raise
    except Exception as e:
        monitoring_service.record_request("/api/news", 0, 500)
        raise HTTPException(status_code=500, detail=str(e))
