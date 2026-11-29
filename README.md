# Ecofy

[![Live App](https://img.shields.io/badge/Live%20App-Render-46E3B7?style=for-the-badge)](https://ecofy-iw6e.onrender.com/)
[![Framework](https://img.shields.io/badge/Next.js%2016-App%20Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](app)
[![Database](https://img.shields.io/badge/PostgreSQL-Prisma%20%2B%20Neon-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](prisma/schema.prisma)
[![Auth](https://img.shields.io/badge/Auth-Better%20Auth-111111?style=for-the-badge)](lib/auth.ts)

Ecofy is a full-stack grocery e-commerce platform: a customer storefront and a role-based admin panel. Customers browse the catalog, filter and search products, manage a cart and wishlist, and check out with bKash, card / online banking (SSLCommerz) or Cash on Delivery. Staff manage products, media, categories, orders, payments, customers, blog posts and store settings from the admin panel. Below 1024px the storefront behaves like a native app, with a bottom tab bar, bottom sheets and a sticky mini-cart.

**Live application:** [https://ecofy-iw6e.onrender.com/](https://ecofy-iw6e.onrender.com/)

### Demo login

Sign in at [/sign-in](https://ecofy-iw6e.onrender.com/sign-in) with the demo customer account. It already has a cart, a wishlist and orders in several states.

| Role     | Email                       | Password      |
| -------- | --------------------------- | ------------- |
| Customer | `dianne.russell@ecofy.test` | `customer328` |

> The live site runs on Render's free tier, so the first request after a while can take up to a minute while the service wakes up.

## Preview

### Home

![Home](docs/screenshots/home.png)

### Shop

![Shop](docs/screenshots/shop.png)

### Product Details

![Product Details](docs/screenshots/product.png)

### Shopping Cart

![Shopping Cart](docs/screenshots/cart.png)

### Checkout

![Checkout](docs/screenshots/checkout.png)

### Customer Dashboard

![Customer Dashboard](docs/screenshots/account.png)

### Order Details

![Order Details](docs/screenshots/order-details.png)

### Blog

![Blog](docs/screenshots/blog.png)

### Mobile App Shell

<p>
  <img src="docs/screenshots/mobile-home.png" alt="Mobile home" width="300" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-shop.png" alt="Mobile shop" width="300" />
</p>

### Admin Dashboard

![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Admin Order Management

![Admin Order Management](docs/screenshots/admin-orders.png)

### Admin Product List

![Admin Product List](docs/screenshots/admin-products.png)

### Admin Transactions

![Admin Transactions](docs/screenshots/admin-transactions.png)

## Features

**Storefront**

- Home page with hero banners, category rails, featured and discounted products
- Shop listing with category, price, rating and tag filters, sorting, grid / list view and search
- Product pages with image gallery, variants, description, additional info and customer reviews
- Cart and wishlist for guests (httpOnly cookies) that merge into the account on sign-in
- Customer account: dashboard, order history, order details with status tracker, invoice download, cancel / pay again / order again, address and profile settings
- Blog with categories, tags, search and moderated guest comments
- BDT pricing with a display-only USD currency switch

**Checkout and payments**

- Three payment methods: bKash Tokenized Checkout, SSLCommerz (cards / online banking) and Cash on Delivery
- Prices, discounts, shipping and COD fees recomputed on the server; idempotent order placement
- Stock reservation on checkout, released on failure or expiry
- Payment ledger (charges, COD collections, refunds) with gateway reconciliation and a "needs attention" view
- COD protection: per-phone rate limits and flagging of repeat cancellers

**Admin panel**

- Dashboard with sales, orders, top products and weekly reports
- Order management with a single set of status-transition rules, optimistic concurrency, history, audit log and customer emails
- Product management: variants, pricing, sale windows, stock, rich-text descriptions, media library with direct-to-bucket uploads
- Categories, transactions (with refunds and gateway verification), blog posts and comment moderation
- Control Authority: staff roles with a permission matrix, invite-only team members, TOTP two-factor auth
- Store settings: profile, shipping zones, payment switches, couriers, upload rules and SEO

**Platform**

- Mobile-first responsive layout with a native-app shell below laptop (tab bar, bottom sheets, rails, sticky actions)
- Installable PWA manifest and generated app icons
- Cached catalog reads with tag-based invalidation (Next.js Cache Components)
- Server actions validated with zod and re-authorized on every call
- Scheduled jobs for order expiry, payment reconciliation, post publishing and media cleanup

## Tech Stack

| Area           | Technology                                                            |
| -------------- | --------------------------------------------------------------------- |
| Framework      | Next.js 16 (App Router, Turbopack, Cache Components), React 19        |
| Language       | TypeScript (strict)                                                   |
| Styling / UI   | Tailwind CSS v4, shadcn/ui (Radix), Lucide icons, vaul, Embla         |
| Forms / Data   | React Hook Form, zod 4, server actions                                |
| Database       | PostgreSQL on Neon, Prisma 7                                          |
| Auth           | Better Auth (email + password, Google OAuth, TOTP 2FA)                |
| Payments       | bKash Tokenized Checkout, SSLCommerz v4, Cash on Delivery             |
| Storage        | Neon Object Storage (S3-compatible, AWS SDK, presigned uploads)       |
| Content        | TipTap rich-text editor, sanitize-html                                |
| Charts         | Recharts                                                              |
| Testing        | Playwright                                                            |
| Deployment     | Render                                                                |

## Project Structure

```text
ecofy/
+-- app/
|   +-- (shop)/              # Storefront: home, shop, product, cart, checkout, blog
|   |   +-- (auth)/          # Sign in / sign up / password reset
|   |   +-- (account)/       # Customer account (requires a session)
|   +-- admin/               # Admin panel: (auth) login pages, (panel) pages in the shell
|   +-- api/                 # Auth, payment callbacks, cron jobs
+-- components/
|   +-- ui/                  # shadcn/ui primitives
|   +-- shop/                # Storefront components
|   +-- admin/               # Admin components
|   +-- shared/              # Shared building blocks (container, sheets, rails, dialogs)
+-- lib/
|   +-- actions/             # Server actions (all mutations)
|   +-- queries/             # Cached reads
|   +-- validations/         # zod schemas
|   +-- payments/            # bKash, SSLCommerz, COD, ledger, reconciliation
|   +-- orders/              # Order status transitions
|   +-- auth/                # Permissions matrix
+-- prisma/                  # Schema, migrations, seed
+-- scripts/                 # Tokens, assets, icons, admin and storage scripts
+-- designs/                 # Design reference, tokens and assets
+-- e2e/                     # Playwright tests
+-- proxy.ts                 # Route protection and redirects
```

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm
- A PostgreSQL database (Neon recommended)

### Installation

```bash
pnpm install
```

### Environment Variables

Create an environment file from the example:

```bash
cp .env.example .env
```

Update the values for your environment:

```env
# Database (Neon): pooled URL for the app, direct URL for migrations and seed
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx-pooler.REGION.aws.neon.tech/ecofy?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@ep-xxxx.REGION.aws.neon.tech/ecofy?sslmode=require"

# Better Auth
BETTER_AUTH_SECRET=""                 # openssl rand -base64 32
BETTER_AUTH_URL="http://localhost:3000"
GOOGLE_CLIENT_ID=""                   # optional
GOOGLE_CLIENT_SECRET=""               # optional

# Product media (Neon Object Storage, S3-compatible)
AWS_ENDPOINT_URL_S3=""
AWS_REGION="auto"
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""

# Seeded accounts
SEED_PASSWORD="change-me-123"         # admin and staff accounts
CUSTOMER_PASSWORD="change-me-456"     # customer accounts

# Checkout and payments
APP_URL="http://localhost:3000"       # public https origin in production
CRON_SECRET=""                        # openssl rand -hex 24
BKASH_BASE_URL="https://tokenized.sandbox.bka.sh/v2/tokenized-checkout"
BKASH_APP_KEY=""
BKASH_APP_SECRET=""
BKASH_USERNAME=""
BKASH_PASSWORD=""
SSLCZ_STORE_ID=""
SSLCZ_STORE_PASSWORD=""
SSLCZ_IS_LIVE="false"
```

A missing or invalid gateway config only disables that payment method. See [.env.example](.env.example) for every option.

### Database

```bash
pnpm db:migrate     # apply migrations
pnpm db:seed        # demo catalog, users, orders, cart, blog and store settings
```

The seed prints the demo accounts:

| Account                     | Role              | Password            |
| --------------------------- | ----------------- | ------------------- |
| `admin@ecofy.test`          | Super Admin       | `SEED_PASSWORD`     |
| `staff@ecofy.test`          | Staff (Manager)   | `SEED_PASSWORD`     |
| `editor@ecofy.test`         | Staff (Editor)    | `SEED_PASSWORD`     |
| `support@ecofy.test`        | Staff (Support)   | `SEED_PASSWORD`     |
| `dianne.russell@ecofy.test` | Customer          | `CUSTOMER_PASSWORD` |

Admin and staff sign in at `/admin/login`; customers at `/sign-in`.

## Running Locally

Start the development server:

```bash
pnpm dev
```

Build and start the production server:

```bash
pnpm build
pnpm start
```

Other commands:

| Command                                    | Purpose                                         |
| ------------------------------------------ | ----------------------------------------------- |
| `pnpm lint`                                | ESLint plus the project's design rules          |
| `pnpm typecheck`                           | Generate route types and run `tsc`              |
| `pnpm test:e2e`                            | Playwright end-to-end tests                     |
| `pnpm db:studio`                           | Open Prisma Studio                              |
| `pnpm db:deploy`                           | Apply migrations in production                  |
| `pnpm admin:create`                        | Create the first admin account                  |
| `pnpm admin:invite <email> <STAFF\|ADMIN>` | Send a team invite link                         |
| `pnpm storage:cleanup [--hours 24]`        | Delete stale temporary uploads                  |
| `pnpm tokens` / `pnpm icons`               | Regenerate theme CSS / PWA icons from tokens    |

## API Overview

Most reads and writes go through Server Components and server actions. The HTTP endpoints under `/api` are:

| Module         | Route                                                    | Purpose                                                  |
| -------------- | -------------------------------------------------------- | -------------------------------------------------------- |
| Auth           | `/api/auth/*`                                            | Better Auth: sign in / up, sessions, OAuth, 2FA          |
| bKash          | `/api/payments/bkash/callback`                           | bKash Tokenized Checkout callback                        |
| SSLCommerz     | `/api/payments/sslcommerz/{success,fail,cancel,ipn}`     | SSLCommerz redirects and IPN                             |
| Shop           | `/api/shop/products`, `/api/shop/count`                  | Mobile "Load more" pages and filter-sheet result counts  |
| Avatars        | `/api/avatars/[file]`                                    | Uploaded profile pictures                                |
| Cron           | `/api/cron/expire-orders`                                | Expire unpaid orders, apply sale windows, publish posts  |
| Cron           | `/api/cron/reconcile-payments`                           | Verify pending payments with the gateways                |
| Cron           | `/api/cron/media-cleanup`                                | Delete temporary uploads older than 24h                  |

Cron endpoints require `Authorization: Bearer $CRON_SECRET`.

## Deployment

The application is deployed on Render as a Node web service:

- **Live app:** [https://ecofy-iw6e.onrender.com/](https://ecofy-iw6e.onrender.com/)
- **Build:** `pnpm install && pnpm db:deploy && pnpm build`
- **Start:** `pnpm start`
- **Environment:** the variables above, with `APP_URL` and `BETTER_AUTH_URL` set to the public https URL so the payment gateways and auth callbacks reach the app.
- **Scheduled jobs:** call the cron endpoints with the `CRON_SECRET` bearer token. Suggested schedules (also in [vercel.json](vercel.json)): `expire-orders` every 5 minutes, `reconcile-payments` every 15 minutes, `media-cleanup` daily.

## Technical Notes

### Money

- Every amount is **BDT in integer poisha** (1/100 ৳): in the DB, in code and at the gateways. Fields keep the `*Cents` name.
- The topbar currency switcher shows USD at `Settings.usdToBdtRate` (seeded at 123). This is display only; orders are always charged in BDT.
- Each order stores what the customer saw (`displayCurrency`, `fxRate`, `displayTotalCents`) next to the charged `totalCents`.

### Checkout and payments

| Method                                                       | Provider                     | Callbacks                                                   | Log tag   |
| ------------------------------------------------------------ | ---------------------------- | ----------------------------------------------------------- | --------- |
| bKash (Tokenized Checkout, direct)                           | `lib/payments/bkash.ts`      | `GET /api/payments/bkash/callback`                          | `[bkash]` |
| Card / online banking (SSLCommerz v4, no bKash in its gateway) | `lib/payments/sslcommerz.ts` | `POST /api/payments/sslcommerz/{success,fail,cancel,ipn}` | `[sslcz]` |
| Cash on Delivery                                             | `lib/payments/cod.ts`        | none                                                        | `[cod]`   |

1. **`placeOrder`** (`lib/actions/checkout.ts`) re-reads the cart and recomputes every price, discount, shipping rate and COD fee on the server (`lib/checkout/pricing.ts`). In one transaction it creates the order, item price and address snapshots, the stock reservation (`Variant.reserved`) and the first `Payment` attempt. The form's idempotency key is unique, so a double submit creates one order.
2. **Hand-off:** gateways redirect the customer; COD lands on `/checkout/success` straight away with status `PENDING_CONFIRMATION`.
3. **Payment confirmation:**
   - bKash is confirmed by Execute (or Query, after a timeout or error), with amount and invoice checks.
   - SSLCommerz is confirmed only by the Validation API (`val_id`), with `tran_id`, amount and currency checks. The success redirect and the IPN race, and the first to arrive wins.
   - Repeated callbacks are no-ops.
4. **Outcomes:** paid → `PROCESSING` / `PAID`, reserved stock committed and the ordered lines leave the cart. Failed or cancelled → stock released, cart kept; `/checkout/failed` offers "Try again" or "Change method" on the same order.
5. **Expiry:** `PENDING_PAYMENT` orders unpaid after 30 minutes become `EXPIRED` and release their stock (`/api/cron/expire-orders`, and lazily when a result page is opened).

Gateway requests and responses are logged with secrets redacted and stored in `Payment.raw`. bKash allows only 2 Grant Token calls per hour, so the token is cached in the DB (`GatewayToken`).

### Testing payments locally

Gateways must reach your machine over public https:

```bash
pnpm dev
cloudflared tunnel --url http://localhost:3000     # or: ngrok http 3000
# put the printed https URL in .env as APP_URL (and BETTER_AUTH_URL if you sign in through it), restart dev
```

- **bKash sandbox:** use the sandbox credentials and test wallets from the bKash developer portal. `BKASH_SIMULATE_EXECUTE_TIMEOUT=1` (dev only) tests the "execute timed out → query" path.
- **SSLCommerz sandbox:** register a sandbox store at developer.sslcommerz.com and use its test cards. Set the IPN URL to `<APP_URL>/api/payments/sslcommerz/ipn`.
- `PAYMENTS_DROP_CALLBACK=1` (dev only) drops success callbacks to test reconciliation (admin Transactions → Verify with gateway).

### Product media (Neon Object Storage)

- Images live in the branch's `uploads` bucket (S3-compatible, path-style, `public_read`). Code is in `lib/storage/`.
- Keys: `products/{productId}/{uuid}.{ext}`, `tmp/{uuid}.{ext}` (form uploads, moved on save), `media/{uuid}.{ext}` (media library).
- Uploads go browser → bucket through a presigned PUT (5 minutes, Content-Type and Content-Length signed). `confirmUpload` re-reads the object with sharp, creates the `Media` row with a blur placeholder and deletes anything that isn't the declared image.
- `next.config.ts` adds the storage host to `images.remotePatterns` at build time, so rebuild after switching Neon branches. `pnpm db:seed` re-uploads the seed images to the current branch's bucket.

## Useful Links

- [Live Ecofy store](https://ecofy-iw6e.onrender.com/)
- [Storefront](<app/(shop)>)
- [Admin panel](app/admin)
- [Payments](lib/payments)
- [Database schema](prisma/schema.prisma)
- [Design reference](designs/DESIGN.md)
- [Project conventions](CLAUDE.md)
