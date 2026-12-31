# GELO commerce API

The Worker serves the SPA through Workers Static Assets and exposes same-origin endpoints under `/api`.

## Public endpoints

- `GET /api/health` — service and binding readiness (never exposes secrets).
- `GET /api/products` — active products from D1.
- `GET /api/products?category=audio&q=wireless` — category and text filtering.

## Restricted admin endpoint

- `POST /api/admin/products` — create a catalogue item.

The admin endpoint requires `Authorization: Bearer <ADMIN_API_TOKEN>`. Store this value as a Cloudflare Worker secret. Never put it in Vite variables, browser code, GitHub, or the repository. The initial implementation is a minimal server-side integration credential, not a finished multi-user admin identity system. Before opening admin access to staff, add named admin accounts, MFA, role-based permissions, session management, rate limits and audit review.

Example product body:

```json
{
  "sku": "GELO-AUD-001",
  "slug": "studio-pro-wireless-headphones",
  "name": "Studio Pro Wireless Headphones",
  "description": "Immersive everyday listening.",
  "category_slug": "audio",
  "image_url": "https://images.example.com/product.jpg",
  "price_minor": 8950000,
  "currency_code": "NGN",
  "stock_quantity": 12,
  "is_active": false
}
```

Prices are stored in integer minor units (for NGN, kobo). New products are inactive unless explicitly activated. The API does not accept payment card data.

## Database

Cloudflare D1 database: `gelo-accessories-db`.

Schema migration: `migrations/0001_initial_schema.sql`.

The schema includes customer records and addresses, categories, products, inventory movements, orders and line-item snapshots, payment transaction references, shipments, wishlists and admin audit events.

## Not enabled yet

No customer registration/login, public order creation, payment provider, webhook verification, shipping carrier, live FX feed, or production admin UI is enabled. These must be implemented and tested before live transactions. Do not store raw card details.
