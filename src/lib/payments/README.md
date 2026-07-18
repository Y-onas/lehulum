# Frontend Payments (Chapa)

Client helpers for initiating and verifying Chapa donations.

## Folder structure

```
src/lib/payments/
├── README.md
├── types.ts
└── chapa/
    ├── index.ts
    └── checkout.ts
```

## Usage

```ts
import { initializeChapaCheckout, verifyChapaPayment } from '@/lib/payments/chapa';

const { checkoutUrl } = await initializeChapaCheckout({
  amount: 1600,
  currency: 'USD',
  email: 'donor@example.com',
  firstName: 'Jane',
  lastName: 'Doe',
  donationType: 'package',
  packageId: 'dp-full-medical-care',
});

window.location.href = checkoutUrl;
```

## Pages

- `/donate/success` — return URL after Chapa checkout
- `/donate/callback` — optional client-side callback handler
