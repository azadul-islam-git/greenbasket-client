# GreenBasket Client

GreenBasket is a full-stack grocery marketplace storefront and management dashboard. This repository contains the Next.js client for customers, store managers, and administrators.

- **API server repository:** [greenbasket-server](https://github.com/azadul-islam-git/greenbasket-server)
- **Live URL:** add the deployed URL here after deployment

## Key Features

- Email/password authentication with BetterAuth, JWT tokens, and role-based access (`normal_user`, `store_manager`, `admin`); optional Google OAuth sign-in
- Public storefront with product browsing, category/search/offer/price/availability/store filters, sorting, pagination, and URL-synced shop filters
- Public `/stores` directory backed by the API, and an `/about` page
- Dashboard analytics charts (revenue/spending trends, order status donuts, inventory breakdown, top products/stores) powered by aggregated API statistics
- Cart persisted in `localStorage`
- Checkout with delivery details and **Cash on Delivery** or **Stripe** online payment
- Customer dashboard: order history, cancellation rules, profile management
- Wishlist: save/remove products with a navbar badge and a dedicated `/wishlist` page
- Product reviews & ratings: purchase-gated reviews with create/edit/delete, star ratings on product cards/details, and a public `/reviews` page
- Store manager dashboard: store products, product image upload, order status workflow (`pending → confirmed → processing → ready_for_delivery → out_for_delivery → delivered`), profile
- Admin dashboard: overview statistics, store manager creation/activation, store assignment, transaction monitoring
- Protected dashboard routes with server session checks and client role guards
- Floating AI grocery assistant powered by Gemini through the API server
- Loading skeletons, error states, empty states, and a custom 404 page
- Responsive UI with Tailwind CSS v4, shadcn-style components on `@base-ui/react`, and `motion` animations

## Tech Stack

- Next.js 16 (App Router, Turbopack) and React 19
- TypeScript
- Tailwind CSS v4
- BetterAuth + MongoDB adapter + JWT plugin
- `react-hook-form` + `zod` + `sonner`
- `lucide-react` icons
- Stripe Checkout (client redirect flow)
- Gemini API for AI chat (through the Express server)

## Prerequisites

- Node.js 20.9+ (Node.js 22 recommended)
- npm
- MongoDB Atlas or local MongoDB instance
- Running [GreenBasket server](https://github.com/azadul-islam-git/greenbasket-server) on `http://localhost:5000` for products, orders, payments, uploads, admin, and AI endpoints

## Environment Variables

Create `.env.local` in the project root (see `.env.example`):

| Variable | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes | Random secret used by BetterAuth; generate with `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Yes | Base URL of this client, e.g. `http://localhost:3000` |
| `MONGODB_URI` | Yes | MongoDB connection string shared with the server |
| `DB_NAME` | Yes | MongoDB database name, e.g. `greenbasket` |
| `NEXT_PUBLIC_API_URL` | Yes | API **origin only**, no `/api` suffix, e.g. `http://localhost:5000` |
| `GOOGLE_CLIENT_ID` | No | Google OAuth client ID; Google sign-in is disabled when either Google variable is empty |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth client secret |

### Google OAuth Setup

1. Create OAuth 2.0 credentials in Google Cloud Console.
2. Add the authorized redirect URI `http://localhost:3000/api/auth/callback/google` for local development (use `<BETTER_AUTH_URL>/api/auth/callback/google` in production).
3. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local` and restart the dev server.

Social sign-in creates a `normal_user` account by default. The Google helper buttons are always visible, but the provider only works once both variables are configured.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy `.env.example` to `.env.local` and fill in the values.

3. Start the API server from the sibling/`greenbasket-server` repository:

```bash
npm install
npm run dev
```

4. Start the Next.js dev server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

- `npm run dev` — start development server on port 3000
- `npm run build` — create a production build
- `npm run start` — serve the production build
- `npm run lint` — run ESLint
- `npx tsc --noEmit` — run TypeScript checks

## Roles and Dashboard Routes

| Role | Dashboard route | Main capabilities |
| --- | --- | --- |
| `normal_user` | `/dashboard/customer` | Cart, checkout, payments, orders, profile |
| `store_manager` | `/dashboard/manager` | Assigned store products, product image upload, order status updates |
| `admin` | `/dashboard/admin` | Stats/charts, create/activate store managers, assign stores, transactions |

New users can register as a customer or store manager. Admin accounts must be created directly in the database with `role: "admin"`. Admins can create store manager accounts from the admin dashboard.

## Project Structure

```text
src/
  app/                     # Thin route files (public, auth, dashboard groups)
  components/
    layouts/               # Navbar, footer, dashboard shell/header/sidebar/guard
    shared/                # Logo and shared UI
    ui/                    # shadcn-style components built on @base-ui/react
  features/
    auth/                  # Login/register forms and schemas
    cart/                  # Cart provider, hook, storage, validation
    checkout/              # Delivery form, payment, order confirmation
    dashboard/             # Admin/manager/customer dashboard views, charts, analytics utils, services
    stores/                # Public stores directory
    home/                  # Home page sections
    orders/                # Order types, APIs, customer/manager order UI
    products/              # Product APIs, cards, shop, product form
    profile/               # Profile management and image upload
    reviews/               # Product reviews, ratings, review forms, all-reviews page
    wishlist/              # Wishlist context, API, button, wishlist page
    uploads/               # Shared image upload helper
    ai-assistant/          # Floating chat widget and hook
  lib/                     # auth, auth-client, MongoDB client, utils
```

## Wishlist & Reviews

- **Wishlist (`/wishlist`):** available to signed-in customers. The heart button on product cards and product details calls `GET/POST/DELETE /api/wishlists`; the navbar shows the saved item count.
- **Reviews (`/reviews` and product details):** only customers with a non-cancelled order containing the product can submit a review. Reviews support one per customer/product with edit and delete, and public product listings expose `averageRating` and `reviewCount`.

## Payment Flow

- **COD:** `POST /api/orders` creates orders with `paymentStatus: "unpaid"` and `orderStatus: "pending"`. Stock is reserved when orders are created, and COD orders are marked paid when delivered.
- **Stripe:** `POST /api/payments/stripe/checkout-session` creates pending orders and redirects to Stripe Checkout. The success page verifies `?session_id=` via `GET /api/payments/stripe/verify-session/:id`. Cancelled payments return to the payment page with `?canceled=1&session_id=`, which expires the session and restores stock.
- A flat delivery fee of `60` BDT is applied and validated server-side.

## Deployment Notes

- Deploy the Express server on Render/Railway (or similar) and this Next.js app on Vercel.
- Set `NEXT_PUBLIC_API_URL` to the deployed API origin and `BETTER_AUTH_URL` to the deployed client URL.
- Use the same `MONGODB_URI` and `DB_NAME` for both apps.
- Configure the Stripe webhook on the server and set `CLIENT_URL` to the deployed client URL.
- Ensure HTTPS origins are used for BetterAuth cookies and Stripe redirect URLs.
