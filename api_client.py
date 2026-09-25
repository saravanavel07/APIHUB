"""
API Client Service
Executes asynchronous HTTP requests with timing, error handling, and timeout safeguards.
"""

import time
import httpx
from typing import Dict, Any, Optional

class APIClient:
    def __init__(self, timeout: float = 10.0):
        self.timeout = timeout

    async def get(self, url: str, headers: Optional[Dict[str, str]] = None, params: Optional[Dict[str, Any]] = None):
        start_time = time.perf_counter()
        async with httpx.AsyncClient(timeout=self.timeout, follow_redirects=True) as client:
            response = await client.get(url, headers=headers, params=params)
            duration_ms = round((time.perf_counter() - start_time) * 1000)
            return response, duration_ms

    async def post(self, url: str, json_data: Optional[Dict[str, Any]] = None, headers: Optional[Dict[str, str]] = None):
        start_time = time.perf_counter()
        async with httpx.AsyncClient(timeout=self.timeout, follow_redirects=True) as client:
            response = await client.post(url, json=json_data, headers=headers)
            duration_ms = round((time.perf_counter() - start_time) * 1000)
            return response, duration_ms

api_client = APIClient()
