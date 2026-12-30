<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project

GreenBasket client — Next.js 16 (App Router, React 19, Turbopack) storefront + dashboards for a grocery marketplace. Backend is a separate Express/MongoDB repo at `../greenbasket-server` (runs on `http://localhost:5000`); the Next app also talks to MongoDB directly for auth (BetterAuth), so both apps share `MONGODB_URI`/`DB_NAME`.

## Commands

- Use **npm** (`package-lock.json` present).
- `npm run dev` — dev server on port 3000.
- `npm run build` / `npm run start` — production build/serve.
- `npm run lint` — ESLint 10 flat config (`eslint.config.mjs`).
- `npx tsc --noEmit` — typecheck (no script exists; `tsconfig.json` has `noEmit` + `strict`).
- No test suite or test script exists. Verify via `lint` + `tsc --noEmit` + `npm run build`.
- `next dev`/`next build` re-add and may rewrite the two blocks at the top of this file (see `node_modules/next/dist/server/lib/generate-agent-files.js`); keep them in place.

## Environment

`.env.local` is gitignored and there is no `.env.example` in this repo. Required keys (all read at startup/compile time):

- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (e.g. `http://localhost:3000`)
- `MONGODB_URI`, `DB_NAME` — read in `src/lib/db.ts`; throws if missing
- `NEXT_PUBLIC_API_URL` — API **origin only**, no `/api` suffix (e.g. `http://localhost:5000`); every service appends `/api/...`

The Express API must be running for products, orders, payments, uploads, admin, and AI chat endpoints.

## Architecture & conventions

- **Routes are thin wrappers.** `src/app` route groups: `(public)` (navbar/footer + `FloatingAIAssistant`), `(auth)` (login/register), `(dashboard)/dashboard/{admin,manager,customer}`. Page files import and render a component from `src/features/...`.
- **Feature-sliced layout:** `src/features/<feature>/{components,services,schemas,types,hooks}`. Put new UI/business logic in the matching feature folder, not in `src/app`.
- **Auth:** BetterAuth + MongoDB adapter + JWT plugin in `src/lib/auth.ts`; `authClient` in `src/lib/auth-client.ts`. `role` is a BetterAuth additional user field (`normal_user | store_manager | admin`, default `normal_user`); a `before` hook blocks changing `role` via `/update-user`. Register UI only offers `normal_user` / `store_manager`.
- **Authenticated API calls** must fetch a JWT with `const { data } = await authClient.token()` and send `Authorization: Bearer ${data.token}` to the Express API — see `src/features/orders/services/order-api.ts`. Public endpoints (products, AI chat, uploads) omit it.
- **State/data fetching:** no TanStack Query/SWR/Redux. Components are mostly `"use client"` and fetch in `useEffect` or service calls, with local state; use `toast` from `sonner` for errors.
- **Cart:** client-only, persisted in `localStorage` under `greenbasket-cart`; `CartProvider` is in `src/app/layout.tsx`, consumed via `useCart()` (`src/features/cart/hooks/use-cart.ts`), synced with `useSyncExternalStore`.
- **Checkout:** delivery form stored in `sessionStorage` under `greenbasket-checkout` (`src/features/checkout/utils/checkout-storage.ts`), read on `/dashboard/customer/checkout/payment`. Order total uses flat `DELIVERY_FEE = 60` BDT (also enforced server-side).
- **Payments:** `PaymentMethod = "cod" | "stripe"`. COD → `POST /api/orders`, then clear cart + redirect to `/dashboard/customer/checkout/success`. Stripe → `POST /api/payments/stripe/checkout-session`, redirect to `checkoutUrl`; the success page verifies `?session_id=` via `GET /api/payments/stripe/verify-session/:id`.
- **AI assistant:** `src/features/ai-assistant`, floating widget rendered in the public layout; posts `{ message, ... }` to `POST /api/ai/chat` with no auth header.
- **Uploads:** profile images upload via `uploadProfileImage` in `src/features/profile/services/profile-api.ts` → `POST /api/uploads` (ImgBB on server). Product forms take an image URL string, not a file.
- **UI stack:** Tailwind CSS v4 (CSS-first; no `tailwind.config`; custom Turbopack CSS rule in `next.config.ts`), shadcn `base-nova` components in `src/components/ui` built on `@base-ui/react` (not Radix) — inspect an existing component before adding new ones. Icons: `lucide-react`. Forms: `react-hook-form` + `zod` (`zodResolver`). Toasts: `sonner`. Animations: `motion`. `cn` is the `cn` npm package re-exported from `src/lib/utils.ts` (not `clsx`/`tailwind-merge`).
- `next.config.ts` allows `next/image` from any HTTPS hostname (product images come from ImgBB).
- Next 16 detail: dynamic route `params` is a `Promise` and must be awaited (see `src/app/(public)/shop/[id]/page.tsx`). Check `node_modules/next/dist/docs/` for other breaking changes before writing code.

## Known gotchas / current gaps

- `README.md` is still the default create-next-app boilerplate — do not rely on it for setup.
- **No dashboard route/role guard:** `(dashboard)/layout.tsx` renders `DashboardShell` without checking session or role; sidebar/header only hide links. Server APIs enforce roles, but UI routes are reachable by any signed-in user. Add a guard if touching dashboard auth.
- **Google login is not configured:** login/register call `authClient.signIn.social({ provider: "google" })` but `src/lib/auth.ts` has no `socialProviders`.
- **Dead links:** navbar/footer point to nonexistent routes `/stores`, `/about`, `/wishlist`, `/reviews`, and footer `/cart` (real cart is `/dashboard/customer/cart`). Navbar search navigates to `/shop?q=` but `shop-page-content.tsx` keeps its own search state and does not read the query param.
- **Unused/broken helper:** `src/features/auth/services/image-upload.ts` posts to `/api/upload-image`, which does not exist on the server and nothing imports it; use `uploadProfileImage` from `src/features/profile/services/profile-api.ts`.
- No `loading.tsx` / `error.tsx` / `not-found.tsx` files exist anywhere under `src/app`; loading/error handling is per-component (skeletons/spinners and `sonner` toasts).
