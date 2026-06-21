# Brandsforless Gateway

Reverse proxy that unifies `backend`, `web`, and `admin` under a single local URL, so they share one origin and CORS between them is a non-issue.

## Routing

| Path | Proxies to |
| --- | --- |
| `/api/*` | backend (`http://localhost:5000`) |
| `/admin/*` | admin (`http://localhost:3001`) |
| `/*` | web (`http://localhost:3000`) |

## Getting started

Start backend, web, and admin first (each on their usual port), then:

```bash
cd gateway
npm install
cp .env.example .env
npm start
```

Open `http://localhost:8080` for the storefront and `http://localhost:8080/admin` for the admin panel. Both proxy their `/api` calls through this same origin to the backend.
