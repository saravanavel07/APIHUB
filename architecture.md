# API HUB — Architecture Specification

## 1. Architectural Overview
API HUB is designed as a modular, real-time developer API aggregation and monitoring platform. It bridges external REST APIs behind a unified gateway, handling authentication, caching, error normalization, millisecond response-time tracking, and interactive developer testing.

```text
               ┌───────────────────────────────┐
               │    Developer / Web Client     │
               └───────────────┬───────────────┘
                               │ HTTPS / JSON
                               ▼
               ┌───────────────────────────────┐
               │        API HUB GATEWAY        │
               │   (Express / FastAPI Core)    │
               ├───────────────────────────────┤
               │ • Real Latency Tracking       │
               │ • Header & Credential Masking │
               │ • Error Normalization (4xx/5xx│
               │ • Request Proxy (CORS Bypass) │
               │ • Interactive OpenAPI /docs   │
               └───────┬───────────────┬───────┘
                       │               │
        ┌──────────────┼───────────────┼──────────────┐
        ▼              ▼               ▼              ▼
   Open-Meteo      NASA APOD      GitHub v3     Exchange Rates
  (Weather API)    (Space API)    (User/Repos)   (Currency API)
```

## 2. API Normalization Standard
Every proxy endpoint returns an authentic payload wrapped with standard telemetry:
- `statusCode`: Upstream HTTP status
- `status`: "ONLINE" | "DEGRADED" | "OFFLINE"
- `latencyMs`: Precise roundtrip duration in milliseconds
- `provider`: Official upstream source

## 3. Security Boundary
- Secrets (`NASA_API_KEY`, `GITHUB_TOKEN`, `NEWS_API_KEY`) stay strictly on the backend and are never sent to the browser.
- The API Tester verifies incoming URLs against RFC 1918 and internal link-local / cloud metadata endpoints (`169.254.169.254`) to prevent Server-Side Request Forgery (SSRF).
