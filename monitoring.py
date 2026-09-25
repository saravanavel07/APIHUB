"""
Monitoring Service
Tracks live latency samples, success/failure counts, and system metrics.
"""

from collections import deque
from datetime import datetime

class MonitoringService:
    def __init__(self, max_history: int = 50):
        self.history = deque(maxlen=max_history)
        self.total_requests = 0
        self.success_requests = 0
        self.failed_requests = 0
        self.start_time = datetime.utcnow()

    def record_request(self, endpoint: str, latency_ms: int, status_code: int):
        self.total_requests += 1
        if 200 <= status_code < 400:
            self.success_requests += 1
        else:
            self.failed_requests += 1

        self.history.append({
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "endpoint": endpoint,
            "latencyMs": latency_ms,
            "status": status_code,
        })

    def get_metrics(self):
        uptime = int((datetime.utcnow() - self.start_time).total_seconds())
        avg_latency = (
            round(sum(h["latencyMs"] for h in self.history) / len(self.history))
            if self.history
            else 0
        )
        return {
            "uptimeSeconds": uptime,
            "requestStats": {
                "total": self.total_requests,
                "success": self.success_requests,
                "failed": self.failed_requests,
            },
            "averageLatencyMs": avg_latency,
            "history": list(self.history)[-20:],
        }

monitoring_service = MonitoringService()
