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


## Payment provider onboarding (not registered yet)

GELO Accessories currently has no merchant payment account. Keep checkout disabled until the business completes provider onboarding and the provider approves the account. Do not request or store card numbers, CVV values, bank passwords, or one-time passcodes.

### Required sequence

1. Register the business with a payment provider that supports the merchant's legal entity, settlement country, currencies and intended international customer countries.
2. Complete identity/business verification and obtain production credentials directly from the provider dashboard.
3. Add credentials only as encrypted Cloudflare Worker secrets (never as Vite variables, browser configuration, GitHub source, or D1 records).
4. Implement a provider-specific adapter that creates hosted checkout sessions; redirect customers to the provider's hosted payment page.
5. Verify webhook signatures using the provider's documented algorithm and raw request body. Make webhook processing idempotent and reconcile amount, currency, merchant reference and order reference before marking any order paid.
6. Test successful, declined, abandoned, duplicated, delayed and refunded payment events in the provider's test environment.
7. Confirm settlement, refund and dispute procedures, then enable checkout through an explicit server-side production setting after end-to-end review.

### Current payment API behaviour

- `GET /api/checkout/config` reports that checkout is disabled and explains why.
- `POST /api/checkout/session` returns HTTP 503 with `CHECKOUT_NOT_CONFIGURED`. It does not create an order, payment session or charge.
- No payment provider, API key, public key, webhook secret, or live transaction is configured.

### International selling notes

NGN is the initial catalogue currency. Do not display converted USD/GBP/EUR prices until a reliable FX source and rounding/price-lock policy are implemented. Before enabling international destinations, confirm provider country coverage, settlement currency, shipping serviceability, customs/tax disclosures, and refund handling for each destination.
