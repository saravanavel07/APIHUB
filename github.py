"""
GitHub API Router
"""

from fastapi import APIRouter, HTTPException, Path
from backend.services.api_client import api_client
from backend.services.monitoring import monitoring_service
from backend.config import settings

router = APIRouter(prefix="/api", tags=["GitHub"])

@router.get("/github/{username}")
async def get_github_user(username: str = Path(..., description="GitHub Username")):
    try:
        headers = {
            "User-Agent": "API-Hub-Dashboard/1.0",
            "Accept": "application/vnd.github.v3+json",
        }
        if settings.GITHUB_TOKEN:
            headers["Authorization"] = f"Bearer {settings.GITHUB_TOKEN}"

        user_url = f"https://api.github.com/users/{username}"
        repos_url = f"https://api.github.com/users/{username}/repos?sort=updated&per_page=6"

        user_res, user_ms = await api_client.get(user_url, headers=headers)
        monitoring_service.record_request("/api/github", user_ms, user_res.status_code)

        if user_res.status_code == 404:
            raise HTTPException(status_code=404, detail=f"GitHub user '{username}' not found.")
        if user_res.status_code == 403:
            raise HTTPException(status_code=403, detail="GitHub API rate limit exceeded. Set GITHUB_TOKEN in .env.")
        if user_res.status_code != 200:
            raise HTTPException(status_code=user_res.status_code, detail="GitHub API error")

        user_data = user_res.json()
        repos_res, _ = await api_client.get(repos_url, headers=headers)
        repos_data = repos_res.json() if repos_res.status_code == 200 else []

        repositories = [
            {
                "id": r.get("id"),
                "name": r.get("name"),
                "fullName": r.get("full_name"),
                "description": r.get("description"),
                "language": r.get("language"),
                "stars": r.get("stargazers_count"),
                "forks": r.get("forks_count"),
                "htmlUrl": r.get("html_url"),
                "updatedAt": r.get("updated_at"),
            }
            for r in repos_data
        ]

        return {
            "username": user_data.get("login"),
            "name": user_data.get("name") or user_data.get("login"),
            "avatarUrl": user_data.get("avatar_url"),
            "bio": user_data.get("bio") or "No public bio provided",
            "location": user_data.get("location"),
            "company": user_data.get("company"),
            "blog": user_data.get("blog"),
            "publicRepos": user_data.get("public_repos"),
            "followers": user_data.get("followers"),
            "following": user_data.get("following"),
            "htmlUrl": user_data.get("html_url"),
            "createdAt": user_data.get("created_at"),
            "repositories": repositories,
            "status": "ONLINE",
            "statusCode": 200,
            "latencyMs": user_ms,
            "provider": "GitHub REST API v3",
        }
    except HTTPException:
        raise
    except Exception as e:
        monitoring_service.record_request("/api/github", 0, 500)
        raise HTTPException(status_code=500, detail=str(e))
