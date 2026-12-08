<div align="center">
  <img src="https://raw.githubusercontent.com/saravanavel07/APIHUB/main/assets/api-hub-particles.svg" alt="Animated green API HUB particle field" width="100%" />
  <br />
  <img src="https://raw.githubusercontent.com/saravanavel07/APIHUB/main/api-hub-logo.svg" alt="API HUB original logo" width="180" />

  <h1>API HUB</h1>
  <p><strong>One Hub. Every API. Live Data.</strong></p>
  <p>A developer-focused workspace for exploring APIs, testing requests, and monitoring service health.</p>

  <p>
    <img src="https://img.shields.io/badge/TypeScript-93.8%25-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 93.8%" />
    <img src="https://img.shields.io/badge/Python-5.5%25-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python 5.5%" />
    <img src="https://img.shields.io/badge/Other-0.7%25-6B7280?style=for-the-badge" alt="Other 0.7%" />
  </p>
  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111827" alt="React" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white" alt="Express" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/FastAPI-Python-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  </p>
</div>

---

## About

API HUB brings commonly used live data services and developer tools into one dashboard. Its TypeScript/React frontend connects to an Express gateway, which provides API integrations, request timing, health checks, and an API testing workbench. Python/FastAPI service code and tests are also included in the repository.

## Features

- **API modules:** Weather, NASA Astronomy Picture of the Day, GitHub profiles, JSONPlaceholder, currency conversion, developer news, and quotes.
- **Request workbench:** Send HTTP requests through the app's `/api/tester` endpoint and inspect response data, headers, status, and latency.
- **Monitoring:** Check upstream service health and view request metrics and latency history.
- **Developer tools:** Interactive API docs at `/docs`, command palette, JSON viewer, mock data tools, and terminal-style event logs.
- **Credential configuration:** Optional service keys are read from environment variables on the server.
- **Original branding:** Uses the project's own `api-hub-logo.svg`, paired with a lightweight animated particle banner in `assets/api-hub-particles.svg`.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4 |
| UI and motion | Lucide React, Motion |
| Node gateway | Express 4, TypeScript, `tsx` |
| Python services | Python, FastAPI, Uvicorn, HTTPX, Pydantic |
| Tests | Pytest (Python test files included) |

## Quick start

### Requirements

- Node.js and npm
- Python and pip (only if you plan to use the Python service code)

### Run the TypeScript app

```bash
git clone https://github.com/saravanavel07/APIHUB.git
cd APIHUB
npm install
cp env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The Express server also serves the interactive docs at [http://localhost:3000/docs](http://localhost:3000/docs).

Useful scripts:

```bash
npm run build  # Build the frontend
npm run lint   # Run the TypeScript check
npm start      # Start the server
```

### Configure API keys

Edit `.env` as needed. Most integrations work without optional keys; see [`env.example`](env.example) for the available settings and defaults.

| Variable | Purpose |
| --- | --- |
| `NASA_API_KEY` | NASA APOD access; defaults to `DEMO_KEY` |
| `GITHUB_TOKEN` | Optional GitHub API token for a higher API rate limit |
| `NEWS_API_KEY` | Optional NewsAPI key; without it the app uses the DEV Community feed |
| `PORT` | Server port; defaults to `3000` |

Keep real credentials private: do not commit your `.env` file or paste secrets into public issues.

## API routes

| Route | Purpose |
| --- | --- |
| `GET /api/health` | Service health and request totals |
| `GET /api/metrics` | Latency history and request metrics |
| `GET /api/weather?city=London` | Weather and forecast data |
| `GET /api/nasa` | NASA APOD data |
| `GET /api/github/:username` | Public GitHub profile and repositories |
| `GET /api/posts` | JSONPlaceholder posts |
| `GET /api/currency?from=USD&to=INR` | Currency conversion |
| `GET /api/news?topic=technology` | Developer news feed |
| `GET /api/quote` | Quote service |
| `POST /api/tester` | Proxy a developer HTTP request |
| `GET /api/monitoring` | Probe configured upstream integrations |
| `GET /docs` | Interactive API documentation |

## Repository map

- `App.tsx`, `main.tsx` — React application entry points
- `*Module.tsx` — Dashboard feature modules
- `server.ts` — Express server and TypeScript API routes
- `api-hub-logo.svg` — Original API HUB mark
- `assets/api-hub-particles.svg` — Animated README particle banner
- `main.py`, `*_*.py`, `requirements.txt` — Python service code and dependencies

## License

This project is released under the [MIT License](LICENSE).
