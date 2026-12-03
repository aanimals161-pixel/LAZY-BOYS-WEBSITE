# Lazy Boys — Cloud Kitchen Website

A single-page, modern restaurant site for Lazy Boys, built with **Next.js 16 (App Router)**, React 19 and **SQLite** via Node's built-in `node:sqlite`. Customers browse a photography-led menu, customise items with add-ons, build a cart and pay by cash on delivery, card, JazzCash or Easypaisa. Online payments currently run through a sandbox checkout; orders are validated and priced again on the server, then saved to SQLite.

An admin panel at `/admin` manages products, categories, tax settings, orders and business insights.

## Run it locally

Requires **Node.js 22.5+** (tested on Node 26) because the app uses the built-in `node:sqlite` module.

```bash
npm install
npm run dev
```

Open:

- Website: [http://localhost:3000](http://localhost:3000)
- Admin panel: [http://localhost:3000/admin](http://localhost:3000/admin)

Production:

```bash
npm run build
npm run start
```

## Admin panel

Go to `/admin` and log in.

- Configured local admin password: `123456LB`
- Set `ADMIN_PASSWORD` in `.env.local` (or your host's environment variables) before going live.
- Optional: set `ADMIN_SECRET` to a long random string to sign admin sessions independently of the password.
- Optional: set `ADMIN_COOKIE_SECURE=false` only if the app is served over plain HTTP behind a trusted proxy.

See `.env.example` for the variables.

From the control room you can:

- **Overview** — total revenue, today's revenue, last 7 days, order count, average order value, tax collected, 7-day revenue chart, best sellers, delivery/pickup mix, live status counts and recent orders with payment state.
- **Products** — add, edit, hide/show or delete products. Set name, category, PKR price, image path, tags, emoji, card tone, description, sort order, add-on note and customisability.
- **Categories** — add, edit, hide/show or delete menu categories. Categories drive the public filter tabs and grouped menu headings.
- **Tax settings** — set the tax label and percentage, enable/disable it, choose whether it applies to the delivery fee, and preview the effect on a sample order.
- **Orders** — list every order, see the payment method and payment status, and manually update its kitchen status. The public tracking page shows any manual status override immediately.

Changes are saved to SQLite and appear on the public site after a refresh (the site also refreshes its catalog when the tab regains focus).

## Payments

Checkout offers:

- **Cash on delivery** — no gateway involved; the order is saved with payment status `unpaid` ("Cash due").
- **Debit / credit card, JazzCash, Easypaisa** — the order is saved first, then redirected to a hosted sandbox checkout.

The sandbox flow is enabled with:

```env
PAYMENT_PROVIDER=mock
PAYMENT_ALLOW_MOCK=true
```

`PAYMENT_ALLOW_MOCK=true` is for local development and previews. Remove it, or set it to `false`, before a real deployment. In production the mock is disabled by default and online methods return a clear "not configured" message instead of creating an unpaid order.

### How the sandbox flow works

1. The customer places an order and the server recalculates every price, delivery fee and tax amount.
2. For an online method, `POST /api/payments/checkout` creates a single-use payment intent and returns a redirect URL.
3. `/pay/sandbox` shows the amount, order code and selected method. It does **not** ask for any card or wallet credentials.
4. `POST /api/payments/mock/complete` acts as the server-side callback. It validates the opaque intent token and applies the simulated success or failure outcome.
5. The customer returns to `/?payment=success|failed&code=LB-...`, where the order is reloaded using the saved order code and phone number.

Cards and wallets will always use a PCI-compliant hosted gateway. Never add raw card-number, expiry or CVV fields to this site.

### Going live

A live gateway adapter has not been connected yet. Before accepting real money you need:

- a merchant account with a Pakistani payment aggregator or gateway (for example PayFast, Safepay or Paymob),
- sandbox and live merchant credentials,
- the company bank account/IBAN used for settlement,
- the gateway's signed callback/webhook documentation,
- public HTTPS URLs for the checkout return and webhook endpoints.

Add the chosen provider's adapter to `lib/payments.ts`, keep the same `createPaymentIntent` / `completePaymentIntent` boundary, and verify every callback signature before marking an order paid. The current mock code is deliberately only a safe demonstration and does not transfer funds.

## What's included

- One responsive customer page: hero, menu with category filters, grouped category headings, add-ons, cart drawer, item customiser, checkout and order tracking.
- Admin dashboard with catalog, tax, order management and business insights.
- Theme: mustard `#f4c42d`, deep teal `#0a4a52` and white, with food photography, restrained typography and subtle motion.
- Cart persists in `localStorage`.
- All prices are in PKR. Delivery fee PKR 39, free above PKR 499. Pickup has no fee.
- Checkout supports cash on delivery, debit/credit card, JazzCash and Easypaisa.
- Online methods use a sandbox hosted-checkout flow. No card number, expiry, CVV or wallet PIN is collected by this site.
- Order and payment status update independently; payment is only marked paid after the server-side sandbox callback succeeds.
- Kitchen status updates automatically from the order timestamp unless an admin overrides it.

## Seed data

`lib/menu.ts` seeds the initial categories, products, add-ons and site details when the database is first created. After that, the admin panel is the source of truth for catalog and tax settings.

`lib/catalog.ts` reads/writes the SQLite catalog tables and serves the public menu API.

## API

### Public

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/menu` | Returns site info, categories, menu items, add-ons and active tax settings. |
| `POST` | `/api/orders` | Places an order. Body: `{ customerName, phone, mode, address, notes, paymentMethod, items: [{ itemId, qty, addOnIds }] }`. Prices and tax are recomputed server-side. |
| `GET` | `/api/orders?code=LB-XXXX&phone=...` | Looks up an order, its kitchen status and payment state. Requires the phone number used at checkout. |
| `POST` | `/api/payments/checkout` | Creates a sandbox payment intent. Body: `{ code, phone, method }`. Returns a hosted-checkout redirect URL. |
| `POST` | `/api/payments/mock/complete` | Sandbox callback. Body: `{ token, outcome: "success" \| "failure" }`. |

Example order:

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"A Legend","phone":"+923000000000","mode":"delivery","address":"12 Test Street","notes":"","paymentMethod":"cod","items":[{"itemId":"double-trouble","qty":1,"addOnIds":["extra-patty"]}]}'
```

### Admin

All admin endpoints require the `lb_admin` session cookie obtained from `POST /api/admin/login`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/admin/login` | Log in with `{ password }`. |
| `POST` | `/api/admin/logout` | Clear the admin session. |
| `GET` | `/api/admin/session` | Check the session. |
| `GET` | `/api/admin/catalog` | Categories, products and tax settings. |
| `GET`/`POST` | `/api/admin/categories` | List/create categories. |
| `PATCH`/`DELETE` | `/api/admin/categories/[id]` | Update/delete a category. |
| `GET`/`POST` | `/api/admin/products` | List/create products. |
| `PATCH`/`DELETE` | `/api/admin/products/[id]` | Update/delete a product. |
| `GET`/`PATCH` | `/api/admin/tax` | Read/update tax settings. |
| `GET` | `/api/admin/orders` | List all orders. |
| `PATCH` | `/api/admin/orders/[code]` | Update an order status. |
| `GET` | `/api/admin/insights` | Revenue, sales and order insights. |

## Database

The database is created automatically at `data/lazyboys.db` on first API use. It stores:

- `orders` — customer orders, admin status overrides, payment method and payment status.
- `payment_intents` — single-use sandbox payment sessions and provider references.
- `catalog_categories` — menu categories.
- `catalog_products` — products and add-ons.
- `tax_settings` — active tax configuration.

The file is ignored by Git. Deleting it resets the catalog to the seed data in `lib/menu.ts` and removes all orders.

For deployment, make sure the host has a persistent filesystem (or point the database path at a mounted volume), otherwise catalog edits and orders will be lost on restart.

## Notes

- Contact details in `lib/menu.ts` are placeholders — replace `site.phone`, `site.whatsapp`, `site.instagram`, `site.areas` and `site.hours` with the client's real details before launch.
- Food photography lives in `public/images`. New products can use an existing image path or any image you add to `public/images`.
- The admin password fallback is for local development only. Always set `ADMIN_PASSWORD` before deployment.
- Online payments are sandbox-only until a live gateway adapter and merchant credentials are added. The sandbox does not transfer money.
- The success screen shows the order code, payment state, kitchen status and a payment retry button when payment is still pending or failed.
- `npm run typecheck` checks TypeScript without building.
# LAZY-BOYS-WEBSITE
