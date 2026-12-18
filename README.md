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
    login/              Email/password + Google sign-in
    register/           Registration with photo link or imgbb upload
    profile/            Protected profile editor (role/status read-only)
    unauthorized/       403 page
    dashboard/          Role-based dashboard routes (buyer, seller, admin)
components/
  auth/                 AuthShell, LoginForm, RegisterForm, AuthGuard, AuthLoading
  brand/                Logo mark, wordmark, X/GitHub/LinkedIn icons
  dashboard/            Role-aware dashboard entry
  layout/               Session-aware Header, Footer
  motion/               Shared Reveal animation component
  profile/              ProfileForm
  providers/            AuthProvider (session + live profile + token refresh)
  ui/                   shadcn/ui primitives styled to the design tokens
lib/
  api.ts                Fetch wrapper: bearer JWT, token cache, 401 retry
  auth-client.ts        Better Auth client with JWT plugin
  auth-utils.ts         Safe ?next= redirect helpers
  uploads.ts            Profile image upload via the Express imgbb proxy
  site.ts               Site metadata, navigation, role helpers
  types.ts              Shared API/profile types
  utils.ts              cn helper
```

## Design

The approved direction is **Paper & Ink Studio**: warm paper surfaces, ink-charcoal type, ember accent, Fraunces display headings paired with Geist, editorial cards with 16:10 thumbnails, an ink sidebar for dashboards, and a custom X logo. Full tokens and page blueprints are in `docs/design.md`.

## Deployment (Vercel)

Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` in the Vercel project, then deploy with the default Next.js build settings. The Express API must allow the exact client origin with credentials in CORS. Because `/api/auth/*` is rewritten to the Express server, set `BETTER_AUTH_URL` on the server to the deployed client URL and add `<client-url>/api/auth/callback/google` as an authorized Google OAuth redirect URI.
