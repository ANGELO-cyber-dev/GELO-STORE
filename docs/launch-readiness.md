# GELO Accessories — launch readiness

## Current state

- [x] Dedicated repository and isolated Cloudflare D1 database.
- [x] Storefront connected to the same-origin product API.
- [x] Preview products are explicitly labelled and are not represented as confirmed stock.
- [x] Checkout readiness endpoint explains why payment is unavailable.
- [x] Payment-session endpoint fails closed with HTTP 503 while no provider is configured.
- [x] Payment onboarding and international selling requirements documented.
- [ ] Cloudflare Worker deployed and production URL smoke-tested.
- [ ] Real product catalogue, verified supplier costs, selling prices, photos and stock entered.
- [ ] Named staff accounts, MFA, role-based admin permissions and secure sessions implemented.
- [ ] Customer registration, account recovery and order history implemented and security-tested.
- [ ] Payment provider account approved for the merchant entity and settlement country.
- [ ] Hosted checkout adapter and signed, idempotent webhook handler implemented.
- [ ] Refund, cancellation, chargeback and reconciliation processes tested.
- [ ] Shipping rates, carrier tracking and delivery coverage configured.
- [ ] Tax/customs and international delivery disclosures reviewed for target destinations.
- [ ] Accessibility, mobile, performance, security and end-to-end tests passed.
- [ ] Production deployment approved after reviewing the open pull request.

## Payment onboarding checklist

Because GELO has not registered with a payment provider yet:

1. Register the business/merchant account with a provider that explicitly supports the business's legal entity and settlement country.
2. Complete the provider's identity and business verification process.
3. Confirm supported presentment currencies, settlement currency, international card acceptance, refund handling and dispute fees.
4. Obtain test credentials from the provider's official dashboard.
5. Store credentials only as Cloudflare Worker secrets. Never commit them or expose them in Vite/browser variables.
6. Implement a hosted checkout integration; do not collect or store card details on GELO servers.
7. Verify webhook signatures against the raw request body and make event handling idempotent.
8. Confirm each payment's order reference, amount and currency before marking an order paid.
9. Test success, failure, cancellation, delayed notification, duplicate webhook, refund and chargeback cases.
10. Enable live payments only after the provider approves production access and a complete production-like test passes.

## Deployment sequence

1. Review and merge the feature pull request only after CI is green.
2. Confirm the D1 migration history before applying any additional remote migration.
3. Deploy only the dedicated Worker named `gelo-accessories-store`; do not reuse another project Worker.
4. Verify `/api/health`, `/api/categories`, `/api/products` and `/api/checkout/config`.
5. Confirm `/api/checkout/session` returns 503 and creates no order until payment integration is approved.
6. Configure the custom domain and DNS only after the Worker is healthy.
7. Monitor Worker errors and D1 usage before inviting customers.

## Launch restrictions

Do not enable checkout, advertise delivery dates, or publish preview catalogue prices as live offers until real product, stock, fulfilment and payment details are confirmed. Never store card numbers, CVV values, bank passwords or one-time passcodes.
