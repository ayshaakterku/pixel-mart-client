# PixelMart — Client

**PixelMart** is a multi-vendor digital product marketplace where independent creators sell website templates, UI kits, source code, graphics, illustrations, e-books and presentation templates, and buyers purchase and download them securely.

This repository contains the **Next.js (App Router) frontend**.

- **Live site:** https://pixelmart-client-opal.vercel.app
- **Live API:** https://pixelmart-server-rosy.vercel.app (health check: `/api/health`)
- **API repository:** `../server` (Express + TypeScript + MongoDB)
- **Design specification:** `docs/design.md` (Paper & Ink Studio)
- **Feature map:** `docs/features.md`

## Key features

- Public storefront: Home, Explore Products, Product Details, Become a Seller, About, Contact, Privacy Policy, Terms & Conditions
- Better Auth authentication (email/password + Google) with role-aware navigation and protected routes; registration lets you choose a Buyer or Seller path — Seller intent creates a secure buyer account first and takes you straight to the seller application, switching to Seller only after admin approval
- Password recovery: "Forgot password?" on Login opens `/forgot-password` (emails a one-time reset link through the server) and `/reset-password` validates the token from the link, enforces the password policy, handles expired/invalid links and confirms the change before sending you back to Login
- Seller onboarding: Become a Seller landing page with an application form, live Pending / Approved / Rejected status, rejection feedback and a pre-filled re-apply flow; approved buyers are promoted to seller automatically
- Seller workspace: Add and edit products with thumbnails, up to six preview images, USD pricing, discounts and tags; private product files upload directly from the browser to Supabase Storage with a short-lived signed URL; My Products provides status tabs, search, pagination, details, archive and delete
- Admin moderation: review seller applications (approve or reject with a reason), moderate products across all statuses (approve, reject with a moderated reason, archive, delete) and manage categories (create, edit, activate/deactivate, delete)
- Buyer dashboard: `/dashboard/buyer` aggregation-powered overview (total purchases, total spent, downloadable products, review count, recent purchases and recently accessed downloads with secure re-download), `/purchases` (order history, payment/order status, details and secure downloads), `/reviews` (eligible paid products, create, edit and delete own verified reviews) and `/profile` (name, email, photo, phone, bio; role/status read-only)
- Seller dashboard: `/dashboard/seller` overview (product status counts, paid sales, gross/commission/net earnings, average rating, Recharts monthly sales vs net earnings chart and best sellers), `/sales` (paid line items with gross, 10% commission, net and pagination), `/earnings` (gross, 10%/90% breakdown and monthly history), `/reviews` (read-only, filter by product and rating) and `/profile` (profile editor plus public storefront preview of approved listings)
- Admin dashboard: `/dashboard/admin` overview (users by role, sellers, buyers, blocked users, products, pending approvals, orders, verified gross revenue, Recharts monthly revenue/orders, registrations and category distribution), `/users` (search, role/status filters, role change, block/unblock), `/sellers` and `/products` moderation, `/orders` (search by order ID/buyer email, status filter, details; no manual mark-paid), `/payments` (audit of transaction/order/buyer/gateway/amount/status/validation date and safe validation details), `/reviews` (moderation with required reason, soft-delete) and `/categories`
- Server-side search, filtering, sorting and pagination stored in URL query parameters
- AI Finder on Home: describe what you need in plain language; Express shortlists approved MongoDB products, a server-only LLM ranks and explains up to three, and the UI shows ranked cards with loading, timeout, retry and empty states
- Stripe test-mode checkout (hosted Checkout) with Payment Success / Failed / Cancelled result pages, server-verified prices, idempotent confirmation and short-lived signed downloads
- Optional features: buyer wishlist page (`/dashboard/buyer/wishlist`) and side-by-side comparison of up to three approved products (`/compare`) with a floating selection tray
- Responsive, accessible "Paper & Ink Studio" design with subtle Motion animations and reduced-motion support
- Global loading skeletons, route error boundary plus root `global-error.tsx` with retry, and custom 404

## Tech stack & npm packages

| Package | Purpose |
| --- | --- |
| `next` 16 (App Router), `react` 19, `typescript` | Application framework and typing |
| `tailwindcss` 4 + `@tailwindcss/turbopack`, `tw-animate-css` | Styling and design tokens |
| `shadcn` (Radix primitives via `radix-ui`), `class-variance-authority`, `cn`, `lucide-react` | Accessible UI primitives and icons |
| `motion` | Enter-on-scroll and micro animations |
| `better-auth` | Authentication client (email/password, Google, JWT plugin) |
| `recharts` | Dashboard charts |
| `sonner` | Toast notifications |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Form state, schema validation and typed inputs |
| `next-themes` | Theme helper used by UI primitives |
| `eslint`, `eslint-config-next` | Linting |
| `babel-plugin-react-compiler` (dev, with `reactCompiler: true`) | React Compiler optimisation during builds |

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The Express API is expected at `NEXT_PUBLIC_API_URL` (default `http://localhost:5000`).

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | yes | Base URL of the Express API (no trailing slash). Also used at build time by the Next.js rewrite that proxies `/api/auth/*` to Express so Better Auth cookies are first-party. Vercel builds fail fast if this is missing or points to `localhost` |
| `NEXT_PUBLIC_SITE_URL` | no | Public client origin used for metadata and share links (no trailing slash). Falls back to the Vercel production host on Vercel and `http://localhost:3000` locally |

No secrets belong in `NEXT_PUBLIC_*` variables. Supabase, Stripe, imgBB and AI keys live only in the server environment.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |

## Project structure

```
app/
  layout.tsx            Root layout: fonts, metadata, AuthProvider, tooltip + toast providers
  globals.css           Paper & Ink design tokens (Tailwind v4 @theme)
  loading.tsx           Global skeleton loader
  error.tsx             Route error boundary with retry
  global-error.tsx      Root-layout error boundary with retry (own html/body + styles)
  not-found.tsx         Custom 404
  (public)/             Header + Footer public shell
    page.tsx            Home: hero search, asset mosaic, live AI Finder, real shelves, creators, reviews, CTA
    explore/            URL-driven server search, filters, sort, pagination, loading + error states
    product/[idOrSlug]/ Product details: gallery, pricing, seller link, order summary, wishlist/compare, reviews, purchase actions
    compare/            Side-by-side comparison of up to three approved products from ?ids= (table on desktop, stacked cards on mobile)
    creators/[id]/      Public creator storefront with approved products
    about/ contact/     Static content pages (contact prepares a validated email draft)
    privacy/ terms/     Legal pages
    login/              Email/password + Google sign-in (with Forgot password? link)
    register/           Registration with photo link or imgbb upload
    forgot-password/    Request a one-time password reset link by email
    reset-password/     Choose a new password from the emailed link (?token=...)
    become-seller/      Seller landing page + auth-aware application panel
    cart/               Client-side cart with live totals and server-priced checkout handoff
    checkout/           Buyer-only server quote + Stripe Checkout launch
    payment/            success/ (confirmation + downloads), failed/ and cancelled/ result pages
    profile/            Protected profile editor (role/status read-only)
    unauthorized/       403 page
    dashboard/          /dashboard role redirect (kept outside the dashboard shell)
  (dashboard)/          Protected dashboard shell (ink sidebar + top bar)
    layout.tsx          Wraps every dashboard route in DashboardShell
    dashboard/
      buyer/            Buyer overview, purchases/, reviews/, wishlist/ and profile/
      seller/           Seller overview, products/, products/add/, products/[id]/edit/, sales/, earnings/, reviews/ and profile/
      admin/            Admin overview, users/, sellers/, products/, categories/, orders/, payments/ and reviews/
components/
  admin/                Admin overview, users, seller applications, product moderation, categories, orders, payments and review moderation views
  auth/                 AuthShell, LoginForm, RegisterForm (Buyer/Seller intent), ForgotPasswordForm, ResetPasswordForm, AuthGuard, AuthLoading
  brand/                Logo mark, wordmark, X/GitHub/LinkedIn icons
  buyer/                Buyer overview, purchases table/details, verified-review management and wishlist views
  dashboard/            DashboardShell, nav config, page header, pagination bar, empty state, status badges, confirm/reason dialogs, product details dialog, stat cards, feedback/skeletons and Recharts chart components
  layout/               Session-aware Header, Footer
  motion/               Shared Reveal animation component
  profile/              ProfileForm
  providers/            AuthProvider (session + live profile, wishlist sync, refreshProfile, token refresh)
  seller/               Seller application panel, overview, sales, earnings, read-only reviews, public profile preview, product form, image/tag/file upload controls, edit loader, My Products view
  store/                Storefront: product card, rating, search, explore filters/pagination, gallery, purchase actions, wishlist/compare toggles, AI Finder + ranked recommendation cards, compare tray/view, cart/checkout/payment views, download button, verified review panel + form, content blocks
  ui/                   shadcn/ui primitives styled to the design tokens (including tag-input)
lib/
  api.ts                Fetch wrapper: bearer JWT, token cache, 401 retry
  auth-client.ts        Better Auth client with JWT plugin
  auth-utils.ts         Safe ?next= redirect helpers
  catalog.ts            Catalog types, file type/price limits, formatters (money, dates, file size)
  catalog-api.ts        Typed API helpers for categories, seller applications and products
  public-api.ts         Server-safe public storefront fetches (Home, Explore, product, reviews, creator, compare)
  explore-query.ts      URL query parsing/serialisation and pagination helpers for Explore
  ai-api.ts             Typed AI Finder request with a client-side timeout and friendly errors
  wishlist-api.ts       Typed buyer wishlist list/add/remove helpers
  cart.ts               Reactive local cart store (localStorage + useSyncExternalStore) and helpers
  compare.ts            Reactive local comparison store (localStorage, max 3, useSyncExternalStore, cross-tab sync)
  compare-query.ts      Product id normalisation, /compare URL parsing and link builder
  orders.ts             Order, payment and quote types plus status labels
  orders-api.ts         Typed buyer order, checkout, confirmation and download API helpers
  reviews-api.ts        Typed verified-purchase review eligibility and CRUD helpers
  dashboard.ts          Dashboard response types for buyer, seller and admin views
  dashboard-api.ts      Typed dashboard, seller analytics, admin management and moderation API helpers
  use-is-client.ts      SSR-safe hydration flag for browser-only state
  uploads.ts            Image upload via imgbb proxy; direct signed private product file upload
  site.ts               Site metadata, navigation, role helpers
  types.ts              Shared API/profile types
  utils.ts              cn helper
```

## Public storefront (Home, Explore, Product Details)

- Home fetches one aggregated `GET /api/home` overview (featured, trending, recently added, featured creators, latest verified reviews and real totals). Every shelf shows a graceful empty state when the database has no matching records; nothing is hardcoded.
- Explore fetches `GET /api/products` on the server from URL query parameters (`q`, `category`, `minPrice`, `maxPrice`, `rating`, `fileType`, `sort`, `page`, `limit`). The search field, filter bar and sort select only update the URL, so state is shareable, reload-safe and combined on the backend.
- Product Details uses `GET /api/products/:idOrSlug` and `GET /api/products/:idOrSlug/reviews`. Guests are sent to `/login?next=/product/...` when they try to buy; only buyer accounts can add to cart. Seller names link to `/creators/:id`.
- Product cards and the Product Details page include Wishlist and Compare controls; guests who choose Wishlist sign in and return to the page.

## Cart, checkout, payments and verified reviews

- **Cart** (`/cart`) and **Checkout** (`/checkout`) are buyer-only routes: guests are sent to Login and returned afterwards, while sellers/admins are sent to Unauthorized. The header cart link is shown only to logged-in buyers. Cart items live in `localStorage` with quantity one and are cleared on logout or when a blocked session is ended. The header badge updates live in the current tab and across tabs. Prices shown in the cart are informational; the server recalculates every line from MongoDB at checkout.
- **Product purchase actions**: Buy Now adds the item and navigates to `/checkout`; Add to Cart stays on the product page. Guests are sent to `/login?next=/product/...` and return to the product; only active buyer accounts can add items to the cart or proceed to checkout.
- **Checkout** (`/checkout`, buyer-only) calls `POST /api/orders/quote` with product IDs only (never price/total fields) to display the server-verified order summary. Paying calls `POST /api/orders/checkout`, which creates the pending order and hosted Stripe Checkout Session; the browser is redirected to Stripe.
- **Payment result pages** (`/payment/success`, `/payment/failed`, `/payment/cancelled`) are buyer-only and preserve their `orderId` query parameter through login. Stripe's Checkout `success_url` points to Express `GET /api/payments/stripe/return`: Express re-fetches the session from Stripe, verifies it against the order, marks the order paid idempotently and answers with HTTP 303 to the client success page. The client success page also calls `POST /api/payments/stripe/confirm` for polling delayed payments; the server re-fetches the stored session (the client never sends a trusted session ID), marks the order paid idempotently and the page clears the cart, shows the order summary and offers secure downloads. The failed page only reloads the order and never calls cancel; the cancelled page calls `POST /api/orders/:orderId/cancel` so a pending order is cancelled (or redirected to Success if Stripe already shows it paid). Failed and cancelled pages keep the cart for another attempt.
- **Secure downloads** call `POST /api/orders/:orderId/products/:productId/download-url` for a paid item and open the 120-second signed Supabase URL. The private `fileKey` is never exposed. If Stripe or Supabase is not configured the server replies with a clear 503 message shown in the UI.
- **Verified reviews**: the product page review panel checks `GET /api/reviews/eligibility?productId=...`. Eligible buyers write a star rating and comment; existing reviews can be edited or deleted inline; the product page refreshes so new verified reviews and ratings appear. `/dashboard/buyer/reviews` lists eligible paid products and all own reviews with create/edit/delete dialogs. Reviews remain one per buyer per product and require a paid order.

## AI Finder, wishlist and comparison

- **AI Finder** (Home) posts `{ query }` (5–400 characters) to the public, rate-limited `POST /api/ai/recommend` endpoint through `lib/ai-api.ts` with a 20-second `AbortController` timeout. Only Express knows `AI_API_KEY`; the browser never talks to the model provider. The panel shows a loading status, a friendly `alert` with retry on failures (503 not configured, 502 provider/parse error, 504 timeout, 429 rate limit), an empty state when nothing fits, and ranked recommendation cards with thumbnail, match badge, "Why it fits" reason and wishlist/compare buttons. The server returns only approved products from its MongoDB shortlist.
- **Wishlist** is buyer-only and embedded in `users.wishlist`; there is no extra collection. `WishlistButton` toggles `POST /api/wishlist` / `DELETE /api/wishlist/:productId`, syncs the returned id array into `AuthProvider`, and guards guests (redirect to `/login?next=...`) and non-buyer roles (toast). `/dashboard/buyer/wishlist` loads `GET /api/wishlist`, renders approved saved products as live cards and updates immediately when one is removed; the server prunes products that are no longer approved.
- **Comparison** keeps only product summaries in `localStorage` (`pixelmart:compare`, up to three, no duplicates) through `lib/compare.ts` and `useSyncExternalStore`, synced across tabs. `CompareTray` (mounted in the root layout, hidden on `/compare` and when empty) lists the selections and enables **Compare now** once two or more are chosen. `/compare?ids=...` is a server component that validates/deduplicates the ids (`lib/compare-query.ts`), fetches fresh facts from `GET /api/products/compare?ids=...` and renders a desktop comparison table plus stacked mobile cards covering price/discount, category, file type, file size, rating/reviews, sales, last updated, tags and descriptions. Missing or unapproved ids are reported as `missingIds`, pruned from local state and explained in a notice; errors show a retry action.

## Private product file upload (client flow)

Product files never pass through Express or Vercel Functions:

1. The seller picks a file in `ProductFileField`. The browser validates its extension against the allowed list and its size (max 100 MB).
2. The client asks `POST /api/uploads/product-file/sign` on the Express API for a signed upload ticket (`uploadUrl`, `token`, `fileKey`, `fileType`, `fileSize`).
3. The browser uploads directly to Supabase Storage with `PUT <uploadUrl>` as multipart `FormData` (`cacheControl` + file) and the `x-upsert: false` header.
4. Only the returned storage key is remembered in form state. When the product is created or updated, the client sends `fileKey`, `fileType` and `fileSize`; the key is never shown or returned to buyers.
5. Replacing a file on edit uploads the new file first and sends the new key with the update. Leaving the current file alone sends no file fields.

Thumbnails and preview images use a direct URL or the existing imgBB upload proxy (`POST /api/uploads/image`); the imgBB key stays on the server.

## Role-scoped dashboards

All dashboards live under `/dashboard/<role>` inside the shared responsive shell (`DashboardShell`: collapsible ink sidebar, top bar, profile menu, full-width content) and render only the signed-in role's navigation. `AuthGuard` waits for the Better Auth session and live profile before redirecting, so reloading any dashboard route never sends a signed-in user to Login. Every client fetch relies on the server to enforce roles, ownership and blocked status; no user ID, role, price or total is trusted from the client. Loading states use skeletons, failures show a retry action and empty states never show fake data.

- **Buyer** — Overview (`/dashboard/buyer`) reads `GET /api/buyer/dashboard` and shows KPI cards plus recent purchases and recently accessed downloads (each re-download uses a fresh signed URL). `/purchases`, `/reviews` and `/wishlist` are described above. `/profile` reuses `ProfileForm` with email, role and status shown read-only.
- **Seller** — Overview reads `GET /api/seller/dashboard`, renders KPI cards, a Recharts 12-month gross sales vs net earnings bar chart and a best-sellers list, plus a 10%/90% payout breakdown (no payout automation). `/sales` reads `GET /api/seller/sales` (paginated paid line items with gross, 10% commission, 90% net), `/earnings` reads `GET /api/seller/earnings` (totals and monthly history), `/reviews` reads `GET /api/seller/reviews` with product and rating filters (read-only), and `/profile` combines `ProfileForm` with a live preview from `GET /api/creators/:id` showing approved listings.
- **Admin** — Overview reads `GET /api/admin/dashboard` and charts verified revenue/paid orders, monthly registrations and category distribution. `/users` supports role tabs, status filter, search, details, role changes (buyer/seller/admin) and block/unblock with confirmations; changing your own role refreshes the live profile. `/orders` supports search by order ID or buyer email, status tabs, details and pagination with no manual mark-paid control. `/payments` supports search/filter and shows only allowlisted, non-sensitive verification details. `/reviews` supports published/removed/all tabs, rating and text filters, details and removal through `ReasonDialog`, which requires a moderation reason before calling `PATCH /api/admin/reviews/:id/remove`.

Charts use Recharts with `ResponsiveContainer`, accessible labels, formatted money tooltips, the Paper & Ink chart palette and disabled animation when `prefers-reduced-motion` is set. Dashboard types and API helpers live in `lib/dashboard.ts` and `lib/dashboard-api.ts`; shared KPI cards, status badges, chart wrappers and feedback/skeleton components live under `components/dashboard/`.

## Design

The approved direction is **Paper & Ink Studio**: warm paper surfaces, ink-charcoal type, ember accent, Fraunces display headings paired with Geist, editorial cards with 16:10 thumbnails, an ink sidebar for dashboards, and a custom X logo. Full tokens and page blueprints are in `docs/design.md`.

## Deployment (Vercel)

1. Deploy the `server/` repository first and note its public URL (live: `https://pixelmart-server-rosy.vercel.app`). Create the MongoDB Atlas database, private Supabase bucket, Stripe webhook, Google OAuth client and imgBB/AI keys as described in `server/README.md`.
2. Import the `client/` repository into Vercel and keep the Next.js defaults: root directory `client/`, install `npm install`, build `npm run build`, Node.js 20.9+ (the project declares `engines.node`), output handled by Next.js. No `vercel.json`, output directory override or custom rewrites are needed. If you create the project with `vercel project create` and deploy through the CLI, set the preset explicitly with `vercel project update --framework nextjs` — CLI-created projects default to "Other" and fail with `No Output Directory named "public"`.
3. Add the environment variables in **Project → Settings → Environment Variables** for Production (and Preview if used):
   - `NEXT_PUBLIC_API_URL` = `https://pixelmart-server-rosy.vercel.app` (or your own deployed Express API URL), with no trailing slash. Vercel builds stop with a clear error if this is missing or still points to `localhost`, because the `/api/auth/*` rewrite is compiled at build time.
   - `NEXT_PUBLIC_SITE_URL` = `https://pixelmart-client-opal.vercel.app` (your deployed client origin), with no trailing slash.
4. On the server project, set `CLIENT_URL` and `BETTER_AUTH_URL` to this deployed client origin (exact origin, no trailing slash) so CORS, Better Auth cookies and JWT issuer/audience match, then redeploy the server. Add `<client-url>/api/auth/callback/google` (live: `https://pixelmart-client-opal.vercel.app/api/auth/callback/google`) as an authorized Google OAuth redirect URI, and create the Stripe webhook at `https://pixelmart-server-rosy.vercel.app/api/payments/stripe/webhook` with the events listed in `server/README.md`.
5. Redeploy the client after any `NEXT_PUBLIC_*` change (they are inlined at build time). The Next.js rewrite proxies `/api/auth/*` to the Express server so Better Auth cookies stay first-party; no extra Vercel rewrites are needed for the client.
6. Smoke-test the production deployment: open the home page, reload `/explore`, a product page, `/login` and a protected dashboard route while signed in (the session must survive reloads), then run a Stripe test checkout end to end and confirm `/api/health` on the API.
