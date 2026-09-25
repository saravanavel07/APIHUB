"""
NASA APOD Router
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from backend.services.api_client import api_client
from backend.services.monitoring import monitoring_service
from backend.config import settings

router = APIRouter(prefix="/api", tags=["NASA"])

@router.get("/nasa")
async def get_nasa_apod(date: Optional[str] = Query(None, description="Optional YYYY-MM-DD date")):
    try:
        url = f"https://api.nasa.gov/planetary/apod?api_key={settings.NASA_API_KEY}"
        if date:
            url += f"&date={date}"

        res, ms = await api_client.get(url)
        monitoring_service.record_request("/api/nasa", ms, res.status_code)

        if res.status_code == 429:
            raise HTTPException(
                status_code=429,
                detail="NASA hourly rate limit reached for DEMO_KEY. Configure a NASA_API_KEY in .env."
            )
        if res.status_code != 200:
            raise HTTPException(status_code=res.status_code, detail=res.text)

        data = res.json()
        return {
            "title": data.get("title"),
            "date": data.get("date"),
            "explanation": data.get("explanation"),
            "mediaType": data.get("media_type"),
            "url": data.get("url"),
            "hdurl": data.get("hdurl", data.get("url")),
            "copyright": data.get("copyright", "NASA / Public Domain"),
            "status": "ONLINE",
            "statusCode": 200,
            "latencyMs": ms,
            "provider": "NASA APOD API",
        }
    except HTTPException:
        raise
    except Exception as e:
        monitoring_service.record_request("/api/nasa", 0, 500)
        raise HTTPException(status_code=500, detail=str(e))
