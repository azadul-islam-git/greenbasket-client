# GreenBasket

**A role-based grocery marketplace built with Next.js, TypeScript, Better Auth and MongoDB.**

<p>
  <a href="https://greenbasket-client-sandy.vercel.app/"><strong>Live application</strong></a>
  &nbsp;·&nbsp;
  <a href="https://greenbasket-server-zeta.vercel.app/api/health">API health</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/azadul-islam-git/greenbasket-server">Server repository</a>
</p>

---

## Overview

GreenBasket is a multi-store grocery marketplace where customers can discover products, manage a shopping cart and place orders. Store managers manage products and fulfil orders for their assigned stores, while administrators manage store managers, store assignments and platform transactions.

This repository contains the **Next.js frontend**. Authentication is provided by Better Auth, with MongoDB as its database. Marketplace, order, payment, upload and AI endpoints are served by the companion Express API.

| Resource             | URL                                                                                                            |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Live client**      | [https://greenbasket-client-sandy.vercel.app](https://greenbasket-client-sandy.vercel.app)                     |
| **Live API**         | [https://greenbasket-server-zeta.vercel.app](https://greenbasket-server-zeta.vercel.app)                       |
| **API health check** | [https://greenbasket-server-zeta.vercel.app/api/health](https://greenbasket-server-zeta.vercel.app/api/health) |
| **Server source**    | [github.com/azadul-islam-git/greenbasket-server](https://github.com/azadul-islam-git/greenbasket-server)       |

## Features

### Storefront and product discovery

- Responsive grocery marketplace homepage and public store directory.
- Product browsing with keyword search, category, store, price-range, availability and offer filters.
- Sorting by newest, price, name and discount.
- Server-driven pagination with filter state reflected in the shop URL.
- Product detail pages with stock, pricing and review information.

### Customer experience

- Email/password authentication and optional Google sign-in.
- Customer dashboard with order summaries, recent orders and order history.
- Shopping cart with quantity controls and stock validation.
- Checkout with delivery information and two payment methods: Cash on Delivery and Stripe Checkout.
- Order confirmation and payment verification flow.
- Wishlist with a dedicated page and saved-item count.
- Product reviews and star ratings.
- Customer profile management.

### Store manager experience

- Store manager dashboard with product, inventory, order and sales summaries.
- Product creation, editing and deletion for the manager's assigned store.
- Product image upload through the API and ImgBB.
- Order list and order-status updates through the delivery workflow.
- Store manager profile management.

### Administrator experience

- Admin dashboard with platform statistics and charts.
- Create and manage store manager accounts.
- Activate or deactivate store managers.
- Assign stores to managers.
- View payment transactions and filter by payment status.
- Admin profile management.

### AI grocery assistant and interface feedback

- Floating Gemini-powered grocery assistant that receives catalogue information from the API.
- Loading screens, skeletons, empty states, route-level error handling, a global error boundary and a custom not-found page.
- Responsive layouts, reusable UI components, and subtle interaction animations.

## Technology stack

| Area                 | Technology                                            |
| -------------------- | ----------------------------------------------------- |
| Framework            | Next.js 16.5.3 App Router                             |
| Language             | TypeScript                                            |
| UI                   | React 19, Tailwind CSS 4, Base UI-based components    |
| Authentication       | Better Auth, MongoDB adapter and JWT plugin           |
| Database access      | MongoDB driver (Better Auth database connection)      |
| Forms and validation | React Hook Form, Zod and `@hookform/resolvers`        |
| Notifications        | Sonner                                                |
| Icons                | Lucide React                                          |
| Animation            | Motion                                                |
| Payments             | Stripe Checkout redirect flow through the Express API |
| AI                   | Google Gemini through the Express API                 |
| Hosting              | Vercel                                                |

## Application routes

### Public and authentication routes

| Route                | Purpose                             |
| -------------------- | ----------------------------------- |
| `/`                  | Marketplace homepage                |
| `/shop`              | Product listing, search and filters |
| `/shop/[id]`         | Product details                     |
| `/stores`            | Public store directory              |
| `/about`             | About GreenBasket                   |
| `/reviews`           | Public product reviews              |
| `/wishlist`          | Customer wishlist                   |
| `/login`             | Sign in                             |
| `/register`          | Create an account                   |
| `/api/auth/[...all]` | Better Auth endpoints               |

### Customer dashboard

| Route                                  | Purpose                                          |
| -------------------------------------- | ------------------------------------------------ |
| `/dashboard/customer`                  | Customer overview                                |
| `/dashboard/customer/cart`             | Shopping cart                                    |
| `/dashboard/customer/checkout`         | Delivery information                             |
| `/dashboard/customer/checkout/payment` | Payment selection and Stripe checkout initiation |
| `/dashboard/customer/checkout/success` | Stripe payment confirmation page                 |
| `/dashboard/customer/orders`           | Customer order history                           |
| `/dashboard/customer/profile`          | Customer profile                                 |

### Store manager dashboard

| Route                            | Purpose                |
| -------------------------------- | ---------------------- |
| `/dashboard/manager`             | Store manager overview |
| `/dashboard/manager/products`    | Manage store products  |
| `/dashboard/manager/add-product` | Add a product          |
| `/dashboard/manager/orders`      | Manage store orders    |
| `/dashboard/manager/profile`     | Store manager profile  |

### Admin dashboard

| Route                             | Purpose                       |
| --------------------------------- | ----------------------------- |
| `/dashboard/admin`                | Admin overview                |
| `/dashboard/admin/store-managers` | Manage store manager accounts |
| `/dashboard/admin/assign-store`   | Assign a store to a manager   |
| `/dashboard/admin/transactions`   | View transactions             |
| `/dashboard/admin/profile`        | Admin profile                 |

## Roles and access

GreenBasket uses the following role values:

| Role            | Dashboard             | Main access                                                          |
| --------------- | --------------------- | -------------------------------------------------------------------- |
| `normal_user`   | `/dashboard/customer` | Browse, cart, checkout, orders, wishlist, reviews and profile        |
| `store_manager` | `/dashboard/manager`  | Products and orders belonging to the assigned store                  |
| `admin`         | `/dashboard/admin`    | Platform overview, store managers, store assignment and transactions |

Public registration supports customer and store manager roles. Administrator access is provisioned separately; the public registration flow does not allow users to assign themselves the admin role.

## Getting started

### Prerequisites

- Node.js **24.x** and npm.
- MongoDB Atlas or a reachable MongoDB deployment.
- The [GreenBasket server](https://github.com/azadul-islam-git/greenbasket-server) running locally or a reachable deployed API.
- Google OAuth credentials if Google sign-in is required.

### 1. Clone and install

```bash
git clone https://github.com/azadul-islam-git/greenbasket-client.git
cd greenbasket-client
npm install
```

### 2. Configure environment variables

Create `.env.local` in the client project root. You can use `.env.example` as the template.

```env
BETTER_AUTH_SECRET=replace-with-a-long-random-secret
BETTER_AUTH_URL=http://localhost:3000

MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/<database-options>
DB_NAME=greenbasket

# API origin only — do not append /api
NEXT_PUBLIC_API_URL=http://localhost:5000

# Optional: configure both values to enable Google sign-in
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

Generate a strong Better Auth secret, for example:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Keep `.env.local` out of Git. Never commit database credentials, OAuth secrets or the Better Auth secret.

### 3. Configure Google OAuth (optional)

If Google sign-in is enabled, create an OAuth 2.0 Web application client in Google Cloud Console and add this authorized redirect URI for local development:

```text
http://localhost:3000/api/auth/callback/google
```

For production, add:

```text
https://greenbasket-client-sandy.vercel.app/api/auth/callback/google
```

Set both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The provider is configured only when both values are present.

### 4. Start the API server

In a separate terminal, start the companion server and make sure it is configured with the same MongoDB database:

```bash
cd ../greenbasket-server
npm install
npm run dev
```

The local API should be available at `http://localhost:5000`.

### 5. Start the client

Return to the client project and run:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable               | Required | Description                                                                            |
| ---------------------- | -------- | -------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`   | Yes      | Secret used to sign and secure Better Auth sessions/tokens. Use a strong random value. |
| `BETTER_AUTH_URL`      | Yes      | Base URL of this Next.js application.                                                  |
| `MONGODB_URI`          | Yes      | MongoDB connection string used by Better Auth.                                         |
| `DB_NAME`              | Yes      | MongoDB database name; the project uses `greenbasket`.                                 |
| `NEXT_PUBLIC_API_URL`  | Yes      | Express API origin only, without an `/api` suffix.                                     |
| `GOOGLE_CLIENT_ID`     | Optional | Google OAuth client ID.                                                                |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth client secret.                                                            |

### Production configuration

The production client is hosted at:

```text
https://greenbasket-client-sandy.vercel.app
```

Its API origin is:

```text
https://greenbasket-server-zeta.vercel.app
```

Set the corresponding values in the **greenbasket-client** Vercel project's Production environment:

| Variable               | Production value                                          |
| ---------------------- | --------------------------------------------------------- |
| `BETTER_AUTH_URL`      | `https://greenbasket-client-sandy.vercel.app`             |
| `NEXT_PUBLIC_API_URL`  | `https://greenbasket-server-zeta.vercel.app`              |
| `DB_NAME`              | `greenbasket`                                             |
| `MONGODB_URI`          | Your MongoDB Atlas connection string                      |
| `BETTER_AUTH_SECRET`   | A strong production-only secret                           |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID (if Google sign-in is enabled)     |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret (if Google sign-in is enabled) |

After changing Vercel environment variables, create a new deployment for the changes to take effect. `NEXT_PUBLIC_API_URL` is included in the client build, so it must be set before deploying the client.

## Available scripts

| Command            | Description                                      |
| ------------------ | ------------------------------------------------ |
| `npm run dev`      | Start the Next.js development server             |
| `npm run build`    | Create an optimized production build             |
| `npm run start`    | Run the production build locally                 |
| `npm run lint`     | Run ESLint                                       |
| `npx tsc --noEmit` | Run the TypeScript check without emitting files  |
| `npm audit`        | Check dependencies for known security advisories |

## Project structure

```text
src/
├── app/
│   ├── (auth)/                  # Login and registration routes
│   ├── (dashboard)/             # Customer, manager and admin routes
│   ├── (public)/                # Homepage, shop, stores, about and reviews
│   ├── api/auth/                # Better Auth route handler
│   ├── error.tsx                # Route-level error boundary
│   ├── global-error.tsx         # Root-level global error boundary
│   ├── loading.tsx              # Global loading UI
│   └── not-found.tsx            # Custom 404 page
├── components/
│   ├── layouts/                 # Navbar, footer and dashboard layouts
│   ├── shared/                  # Shared components such as the logo
│   └── ui/                      # Reusable Base UI-based components
├── features/
│   ├── ai-assistant/            # Grocery assistant UI and API client
│   ├── auth/                    # Authentication forms and services
│   ├── cart/                    # Cart context, hook and components
│   ├── checkout/                # Delivery and payment flow
│   ├── dashboard/               # Dashboard views, charts and services
│   ├── home/                    # Homepage sections
│   ├── orders/                  # Customer and manager order features
│   ├── products/                # Shop, product cards and product forms
│   ├── profile/                 # Profile management
│   ├── reviews/                 # Ratings and review UI
│   ├── stores/                  # Store directory
│   ├── uploads/                 # Image upload client service
│   └── wishlist/                # Wishlist state and UI
└── lib/                         # Auth, MongoDB and shared utilities
```

## Deployment

The client is deployed on Vercel:

**Production:** [https://greenbasket-client-sandy.vercel.app](https://greenbasket-client-sandy.vercel.app)

Recommended Vercel project configuration:

- Root directory: repository root (`./`).
- Framework: Next.js (detected automatically).
- Node.js version: `24.x`.
- Build command: `next build` (default).
- Install command: `npm install` (default).

The Express API is deployed separately. Configure its allowed CORS origin and authentication issuer URL to match the client production origin. The API repository README contains the server environment and Stripe webhook setup.

## Security notes

- Do not commit `.env.local` or any real API keys, secrets or database connection strings.
- Use separate secrets for local development and production.
- Restrict MongoDB Atlas network access and database permissions appropriately.
- Register the production Google OAuth redirect URI with the exact deployed client origin.
- Configure environment variables in Vercel rather than embedding secrets in source code.

---

**GreenBasket Client** · Next.js frontend for the GreenBasket Smart Grocery Marketplace & Delivery System.
