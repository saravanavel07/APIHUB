"""
JSONPlaceholder Router
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from backend.services.api_client import api_client
from backend.services.monitoring import monitoring_service

router = APIRouter(prefix="/api", tags=["JSONPlaceholder"])

@router.get("/posts")
async def get_posts(
    id: Optional[int] = Query(None, description="Specific post ID"),
    limit: int = Query(6, ge=1, le=50, description="Number of posts to return")
):
    try:
        url = (
            f"https://jsonplaceholder.typicode.com/posts/{id}"
            if id is not None
            else f"https://jsonplaceholder.typicode.com/posts?_limit={limit}"
        )
        res, ms = await api_client.get(url)
        monitoring_service.record_request("/api/posts", ms, res.status_code)

        if res.status_code != 200:
            raise HTTPException(status_code=res.status_code, detail="JSONPlaceholder error")

        data = res.json()
        return {
            "data": data,
            "isSingle": id is not None,
            "statusCode": 200,
            "status": "ONLINE",
            "latencyMs": ms,
            "provider": "JSONPlaceholder REST API",
        }
    except HTTPException:
        raise
    except Exception as e:
        monitoring_service.record_request("/api/posts", 0, 500)
        raise HTTPException(status_code=500, detail=str(e))
