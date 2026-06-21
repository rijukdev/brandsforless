# Brandsforless Admin Panel

Internal admin dashboard for managing the brandsforless catalog and orders. Built with Vite + React + TypeScript + Tailwind CSS, talking to the NestJS backend's `/api` routes.

## Getting started

```bash
cd admin
npm install
cp .env.example .env   # point VITE_API_URL at your backend
npm run dev
```

Runs on `http://localhost:3001`. The backend must allow this origin in `CORS_ORIGIN` (already configured for `http://localhost:3000,http://localhost:3001`).

## Access

Login is gated to users with `role: "admin"` on the backend. Register a user via the storefront/API, then flip their `role` to `admin` in MongoDB (no promote-to-admin endpoint exists yet).

## Pages

- **Dashboard** — product/order/customer counts
- **Categories** — create/edit/delete, supports nested categories via parent
- **Products** — searchable list, create/edit form with image URLs and the flexible product-details specifications table
- **Orders** — list, detail view, status update (pending → processing → shipped → delivered/cancelled)
- **Users** — read-only list (no admin endpoint yet to change roles from the UI)
