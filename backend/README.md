# Brandsforless Backend API

Ecommerce REST API built with NestJS, TypeScript, and MongoDB (Mongoose).

## Stack

- NestJS 10 + TypeScript
- MongoDB via Mongoose
- JWT auth (Passport) with role-based guards (`customer` / `admin`)
- class-validator / class-transformer for request validation

## Modules

| Module | Routes | Notes |
| --- | --- | --- |
| auth | `POST /api/auth/register`, `POST /api/auth/login` | Issues JWT access tokens |
| users | `GET/PATCH /api/users/me`, `POST /api/users/me/addresses`, admin: `GET /api/users`, `GET /api/users/:id` | |
| categories | `GET /api/categories`, `GET /api/categories/:id`, admin: `POST/PATCH/DELETE` | Supports nested categories via `parent` |
| products | `GET /api/products` (search/filter/paginate), `GET /api/products/:id`, admin: `POST/PATCH/DELETE` | Text index on name/description/brand |
| cart | `GET /api/cart`, `POST /api/cart/items`, `PATCH/DELETE /api/cart/items/:productId`, `DELETE /api/cart` | One cart per user |
| orders | `POST /api/orders` (checkout from cart), `GET /api/orders/me`, `GET /api/orders/:id`, admin: `GET /api/orders`, `PATCH /api/orders/:id/status` | Decrements product stock on checkout |

## Getting started

```bash
cd backend
npm install
cp .env.example .env   # then edit MONGODB_URI / JWT_SECRET
npm run start:dev
```

API will be available at `http://localhost:5000/api`, health check at `GET /api/health`.

## Environment variables

See [.env.example](.env.example) — `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PORT`, `CORS_ORIGIN`.

## Creating the first admin user

There's no seed script yet. Register a normal user via `/api/auth/register`, then manually update that user's `role` field to `admin` in MongoDB.
