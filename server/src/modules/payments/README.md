# Payments Module

Payment processing for donations via [Chapa](https://chapa.co) (Ethiopia).

## Folder structure

```
payments/
├── README.md
├── payments.routes.ts       # HTTP routes (initialize, verify, webhook, admin list)
├── payments.service.ts      # Business logic, DB persistence, campaign totals
├── payments.validation.ts   # Zod schemas for request bodies
└── providers/
    └── chapa/
        ├── chapa.config.ts      # Env-based configuration
        ├── chapa.types.ts       # Chapa API request/response types
        ├── chapa.client.ts      # Low-level Chapa HTTP/SDK wrapper
        ├── chapa.service.ts     # Initialize + verify payment flows
        └── chapa.webhook.ts     # Webhook signature verification + handlers
```

## API endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/payments/chapa/initialize` | Public | Start a Chapa checkout session |
| GET | `/api/payments/chapa/verify/:txRef` | Public | Verify payment after redirect |
| POST | `/api/payments/chapa/webhook` | Chapa signature | Server-to-server payment events |
| GET | `/api/payments/manage` | Admin | List all payment records |
| GET | `/api/payments/:id` | Admin | Single payment record |

## Environment variables

```env
CHAPA_SECRET_KEY=CHASECK_TEST-...
CHAPA_WEBHOOK_SECRET=whsec_...
PAYMENT_PROVIDER=chapa
```

## Frontend integration

See `src/lib/payments/` for client helpers used by `DonatePage` and callback pages.
