<div align="center">

# API HUB

**One Hub. Every API. Live Data.**

*A unified, developer-focused API integration, testing workbench, and real-time monitoring console.*

[![License: MIT](https://img.shields.io/badge/License-MIT-00FF66.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Runtime-Node.js%20v20%20%7C%20FastAPI-063D20.svg)]()
[![TypeScript](https://img.shields.io/badge/Language-TypeScript%20%26%20Python-00FF66.svg)]()
[![Status](https://img.shields.io/badge/Status-Production%20Ready-00FF66.svg)]()

</div>

---

## 📌 Overview

**API HUB** is a high-performance developer command center designed to aggregate, normalize, test, and monitor diverse REST APIs within a single dark-mode, terminal-grade interface. Built with an anti-slop developer philosophy, it strictly avoids fabricated statistics, artificial delays, or fake payloads. Every metric, roundtrip latency, and status code reflects authentic upstream network communication.

---

## ⚡ Key Capabilities

- 🛰️ **Unified Gateway Architecture**: Single proxy layer preventing CORS issues, masking private tokens, and normalizing error responses across external services.
- ⚡ **Real Latency Telemetry**: Microsecond timing of requests with real-time SVG sparklines, peak latency calculations, and request counters.
- ⌨️ **Command Palette (`Cmd+K` / `Ctrl+K`)**: Global keyboard-driven command palette for instant navigation across all API modules, console sections, Swagger docs, and developer utilities.
- 🧪 **API Tester Workbench**: Integrated HTTP client supporting `GET`, `POST`, `PUT`, and `DELETE`, complete with custom header injectors, JSON body formatting, syntax highlighting, and SSRF filtering.
- 📟 **Developer Terminal Stream**: Live event bus logging network dispatches, HTTP status codes, error traces, and system boot procedures.
- 📊 **Watchdog Monitoring Matrix**: Automated background ping probes across 7 upstream services with degradation thresholds.
- 🔒 **Credential Vault**: Client and server-side secret management with masked inputs, zero hardcoding policies, and `.env` synchronization.
- 📖 **Interactive OpenAPI Specs**: Integrated Swagger UI available at `/docs` with interactive parameter experimentation.

---

## 🔌 Integrated API Modules

| Module | Upstream Provider | Endpoint | Telemetry & Features |
|---|---|---|---|
| **Weather** | Open-Meteo REST | `GET /api/weather` | Global city search, feels-like temperature, wind, humidity, 5-day forecast |
| **NASA APOD** | NASA Planetary Data | `GET /api/nasa` | Daily astrophysics frame, historical calendar lookup, explanation, HD view |
| **GitHub** | GitHub REST API v3 | `GET /api/github/:user` | Profile stats, followers, repos, stars, forks, language badges |
| **JSONPlaceholder** | JSONPlaceholder | `GET /api/posts` | Mock entity queries, post ID filtering, status benchmarking |
| **Currency** | Open Exchange Rates | `GET /api/currency` | Spot conversions across major world currencies, spread calculations |
| **News** | DEV Community Wire | `GET /api/news` | Real-time engineering writeups, topic filtering (Python, AI, DevOps) |
| **Quote Engine** | Quotation Service | `GET /api/quote` | Software philosophy quotes with author attribution |
| **Workbench** | API Hub Proxy | `POST /api/tester` | Custom developer HTTP workbench with SSRF security guardrails |

---

## 🏗️ Architecture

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

---

## 🚀 Quick Start

### 1. Clone & Install Dependencies

```bash
# Clone the repository
git clone https://github.com/saravanavel/api-hub.git
cd api-hub

# Install Node.js dependencies
npm install
```

### 2. Configure Environment

Copy the template configuration:
```bash
cp .env.example .env
```

Edit `.env` with your preferred credentials:
```env
NASA_API_KEY=DEMO_KEY
GITHUB_TOKEN=
PORT=3000
```

### 3. Run Development Server

```bash
# Start full-stack gateway and Vite frontend
npm run dev
```

The application will be live at `http://localhost:3000`.
The OpenAPI documentation is accessible at `http://localhost:3000/docs`.

---

## 🐍 Alternative Python Backend (FastAPI)

API HUB includes a production-ready Python FastAPI backend in the `/backend` directory:

```bash
# Set up virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install Python requirements
pip install -r requirements.txt

# Run FastAPI server
uvicorn backend.main:app --port 8000 --reload

# Run Python unit tests
pytest tests/
```

---

## 🛡️ Security Best Practices

1. **Token Masking**: No client-side exposure of backend API tokens.
2. **SSRF Guardrails**: The `/api/tester` endpoint strictly rejects local network, loopback (`127.0.0.1`), and Cloud metadata addresses (`169.254.169.254`).
3. **Graceful Degraded States**: When an upstream provider experiences downtime or rate limits (e.g., NASA 429), API HUB provides transparent status codes rather than masked fallback data.

---

## 👨‍💻 Developer & Author

**Saravana Vel**  
*Aspiring Data Analyst | Python | SQL | Data Analytics*

- GitHub: [@saravanavel](https://github.com/saravanavel)
- Project: **API HUB — One Hub. Every API. Live Data.**

---

## 📄 License

This project is open-source software licensed under the [MIT License](LICENSE).
