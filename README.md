# PixelMart — Client

**PixelMart** is a multi-vendor digital product marketplace where independent creators sell website templates, UI kits, source code, graphics, illustrations, e-books and presentation templates, and buyers purchase and download them securely.

This repository contains the **Next.js (App Router) frontend**.

- **Live site:** _to be added after deployment_
- **API repository:** `../server` (Express + TypeScript + MongoDB)
- **Design specification:** `docs/design.md` (Paper & Ink Studio)
- **Feature map:** `docs/features.md`

## Key features

- Public storefront: Home, Explore Products, Product Details, Become a Seller, About, Contact, Privacy Policy, Terms & Conditions
- Better Auth authentication (email/password + Google) with role-aware navigation and protected routes
- Seller onboarding: Become a Seller landing page with an application form, live Pending / Approved / Rejected status, rejection feedback and a pre-filled re-apply flow; approved buyers are promoted to seller automatically
- Seller workspace: Add and edit products with thumbnails, up to six preview images, USD pricing, discounts and tags; private product files upload directly from the browser to Supabase Storage with a short-lived signed URL; My Products provides status tabs, search, pagination, details, archive and delete
- Admin moderation: review seller applications (approve or reject with a reason), moderate products across all statuses (approve, reject with a moderated reason, archive, delete) and manage categories (create, edit, activate/deactivate, delete)
- Buyer dashboard: purchases, secure downloads, reviews, wishlist and profile
- Seller dashboard: product submission with direct private uploads, products, sales, earnings, reviews and public profile
- Admin dashboard: users, seller applications, product moderation, orders, payments, reviews and categories with aggregation-driven charts
- Server-side search, filtering, sorting and pagination stored in URL query parameters
- AI product recommendations rendered from the Express API
- Stripe test-mode checkout (hosted Checkout) with Payment Success / Failed / Cancelled result pages
- Optional features: wishlist and up-to-three-product comparison
- Responsive, accessible "Paper & Ink Studio" design with subtle Motion animations and reduced-motion support
- Global loading skeletons, error page with retry, and custom 404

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
| `react-hook-form`, `@hookform/resolvers` | Form state and validation |
| `next-themes` | Theme helper used by UI primitives |
| `eslint`, `eslint-config-next` | Linting |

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
| `NEXT_PUBLIC_API_URL` | yes | Base URL of the Express API (no trailing slash). Also used by the Next.js rewrite that proxies `/api/auth/*` to Express so Better Auth cookies are first-party |
| `NEXT_PUBLIC_SITE_URL` | no | Public client URL used for metadata |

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
  error.tsx             Global error boundary with retry
  not-found.tsx         Custom 404
  (public)/             Header + Footer public shell
    page.tsx            Home: hero search, asset mosaic, AI finder placeholder, real shelves, creators, reviews, CTA
    explore/            URL-driven server search, filters, sort, pagination, loading + error states
    product/[idOrSlug]/ Product details: gallery, pricing, seller link, order summary, reviews, purchase actions
    creators/[id]/      Public creator storefront with approved products
    about/ contact/     Static content pages (contact prepares a validated email draft)
    privacy/ terms/     Legal pages
    login/              Email/password + Google sign-in
    register/           Registration with photo link or imgbb upload
    become-seller/      Seller landing page + auth-aware application panel
    profile/            Protected profile editor (role/status read-only)
    unauthorized/       403 page
    dashboard/          /dashboard role redirect (kept outside the dashboard shell)
  (dashboard)/          Protected dashboard shell (ink sidebar + top bar)
    layout.tsx          Wraps every dashboard route in DashboardShell
    dashboard/
      buyer/            Buyer overview placeholder with quick links
      seller/           Seller overview, products/, products/add/, products/[id]/edit/
      admin/            Admin overview, sellers/, products/, categories/
components/
  admin/                Admin sellers, products and categories moderation views
  auth/                 AuthShell, LoginForm, RegisterForm, AuthGuard, AuthLoading
  brand/                Logo mark, wordmark, X/GitHub/LinkedIn icons
  dashboard/            DashboardShell, nav config, page header, pagination bar, empty state, status badges, confirm/reason dialogs, product details dialog, RoleWelcome
  layout/               Session-aware Header, Footer
  motion/               Shared Reveal animation component
  profile/              ProfileForm
  providers/            AuthProvider (session + live profile, refreshProfile, token refresh)
  seller/               Seller application panel, product form, image/tag/file upload controls, edit loader, My Products view
  store/                Public storefront: product card, rating, search, explore filters/pagination, gallery, purchase actions, content blocks
  ui/                   shadcn/ui primitives styled to the design tokens (including tag-input)
lib/
  api.ts                Fetch wrapper: bearer JWT, token cache, 401 retry
  auth-client.ts        Better Auth client with JWT plugin
  auth-utils.ts         Safe ?next= redirect helpers
  catalog.ts            Catalog types, file type/price limits, formatters (money, dates, file size)
  catalog-api.ts        Typed API helpers for categories, seller applications and products
  public-api.ts         Server-safe public storefront fetches (Home, Explore, product, reviews, creator)
  explore-query.ts      URL query parsing/serialisation and pagination helpers for Explore
  cart.ts               Local cart storage helpers for buyer selections
  uploads.ts            Image upload via imgbb proxy; direct signed private product file upload
  site.ts               Site metadata, navigation, role helpers
  types.ts              Shared API/profile types
  utils.ts              cn helper
```

## Public storefront (Home, Explore, Product Details)

- Home fetches one aggregated `GET /api/home` overview (featured, trending, recently added, featured creators, latest verified reviews and real totals). Every shelf shows a graceful empty state when the database has no matching records; nothing is hardcoded.
- Explore fetches `GET /api/products` on the server from URL query parameters (`q`, `category`, `minPrice`, `maxPrice`, `rating`, `fileType`, `sort`, `page`, `limit`). The search field, filter bar and sort select only update the URL, so state is shareable, reload-safe and combined on the backend.
- Product Details uses `GET /api/products/:idOrSlug` and `GET /api/products/:idOrSlug/reviews`. Guests are sent to `/login?next=/product/...` when they try to buy; only buyer accounts can add to cart. Seller names link to `/creators/:id`.
- The AI Finder panel on Home is a deliberate placeholder until the server-side recommendation endpoint is built.

## Private product file upload (client flow)

Product files never pass through Express or Vercel Functions:

1. The seller picks a file in `ProductFileField`. The browser validates its extension against the allowed list and its size (max 100 MB).
2. The client asks `POST /api/uploads/product-file/sign` on the Express API for a signed upload ticket (`uploadUrl`, `token`, `fileKey`, `fileType`, `fileSize`).
3. The browser uploads directly to Supabase Storage with `PUT <uploadUrl>` as multipart `FormData` (`cacheControl` + file) and the `x-upsert: false` header.
4. Only the returned storage key is remembered in form state. When the product is created or updated, the client sends `fileKey`, `fileType` and `fileSize`; the key is never shown or returned to buyers.
5. Replacing a file on edit uploads the new file first and sends the new key with the update. Leaving the current file alone sends no file fields.

Thumbnails and preview images use a direct URL or the existing imgBB upload proxy (`POST /api/uploads/image`); the imgBB key stays on the server.

## Design

The approved direction is **Paper & Ink Studio**: warm paper surfaces, ink-charcoal type, ember accent, Fraunces display headings paired with Geist, editorial cards with 16:10 thumbnails, an ink sidebar for dashboards, and a custom X logo. Full tokens and page blueprints are in `docs/design.md`.

## Deployment (Vercel)

Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` in the Vercel project, then deploy with the default Next.js build settings. The Express API must allow the exact client origin with credentials in CORS. Because `/api/auth/*` is rewritten to the Express server, set `BETTER_AUTH_URL` on the server to the deployed client URL and add `<client-url>/api/auth/callback/google` as an authorized Google OAuth redirect URI.
