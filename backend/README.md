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
| categories | `GET /api/categories`, `GET /api/categories/tree`, `GET /api/categories/:id`, admin: `POST/PATCH/DELETE` | Unlimited-depth via `parent`; `/tree` returns the nested mega-menu structure (Department → Group → Subcategory) |
| brands | `GET /api/brands` (`?featured=true` for the homepage strip), `GET /api/brands/:id`, admin: `POST/PATCH/DELETE` | First-class entity (name, slug, logo) — products reference a brand by id, not a free-text string |
| products | `GET /api/products` (search/filter/paginate by `category`/`brand`/price), `GET /api/products/:id`, admin: `POST/PATCH/DELETE` | `category` filter is hierarchy-aware (includes descendants). Supports optional `variants: [{size, sku, stock}]` for size-based browsing (descriptive only — cart/order stock decrement still uses the top-level `stock`, not per-variant, as a deliberate scope cut) |
| cart | `GET /api/cart`, `POST /api/cart/items`, `PATCH/DELETE /api/cart/items/:productId`, `DELETE /api/cart` | One cart per user |
| wishlist | `GET /api/wishlist`, `POST /api/wishlist/items`, `DELETE /api/wishlist/items/:productId` | One wishlist per user |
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

## Sample data

`npm run seed` populates categories, brands, and products through the real API (see `scripts/seed.js`). Safe to re-run — already-existing records are skipped.

## Creating the first admin user

Register a normal user via `/api/auth/register`, then manually update that user's `role` field to `admin` in MongoDB.
