# EcoCollect — Smart Waste Collection & Recycling Platform (Frontend)

> **Pickup and recycling built around your routine.**  
> EcoCollect connects homes and businesses with verified waste collectors — schedule pickups, track every request from approval to recycling, pay securely online and see your environmental impact.

[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=0B1F2A)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Radix_%2B_Tailwind-000000?style=for-the-badge&logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![Recharts](https://img.shields.io/badge/Recharts-3.11.3-8884D8?style=for-the-badge&logo=recharts&logoColor=white)](https://recharts.org/)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-1.7.31-4F46E5?style=for-the-badge&logo=betterauth&logoColor=white)](https://www.better-auth.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-15.0.3-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://motion.dev/)
[![Google Gemini](https://img.shields.io/badge/AI-Google_Gemini-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)

---

## 🔗 Live Demo & Backend API

| Resource | URL |
| --- | --- |
| **Live Frontend** | `https://waste-client.vercel.app` _(placeholder — update with your deployed frontend URL)_ |
| **Backend API** | [https://waste-server.vercel.app](https://waste-server.vercel.app) |
| **Backend Health Check** | [https://waste-server.vercel.app/api/health](https://waste-server.vercel.app/api/health) |
| **Local Frontend** | `http://localhost:3000` |
| **Local Backend** | `http://localhost:5000` |

---

## ✨ Key Features

### 🌐 Public & Landing Experience
- **Marketing home page** with animated hero, trust stats, live catalog preview, service areas, how-it-works workflow, recycling awareness, FAQ and CTA sections.
- **Live services catalog (`/services`)** backed by `GET /api/public/categories` — every active waste category renders as a bookable service card with per-kg pricing, accepted examples and pickup links.
- **Waste Categories explorer (`/waste-categories`)** with search, category filter chips, deep links (`?category=`), detail dialogs, examples, transparent pricing and a live service-area checker.
- **About, Privacy Policy and Terms** pages.
- **Auth pages** — email/password login and registration plus **Google OAuth** with a dedicated callback handler.
- **Responsive & accessible UI** — mobile navigation sheet, skip-friendly landmarks, focus states, aria labels and reduced-motion support via `MotionConfig`.
- **Resilient data states** — loading skeletons, clear retryable error panels and helpful empty states across every live-data view.

### 👤 Customer
- **Customer dashboard (`/dashboard`)** — greeting header, six KPI cards, request status overview, Recharts visual summaries and recent requests.
- **5-step pickup request wizard (`/dashboard/request-pickup`)**
  1. Select one or more waste categories (supports `?categoryId=` preselection).
  2. Enter estimated weight, description and optional photo per item (image upload via Cloudinary, validation + preview).
  3. Pickup information — address, service area, preferred date, time window and special instructions.
  4. Review request with per-category rates and estimated fee.
  5. Submit and receive a confirmation with the generated request number.
- **My Requests (`/dashboard/requests`)** — search by request number, status filter, date sorting, pagination and paginated loading skeletons.
- **Request details (`/dashboard/requests/[id]`)** — status timeline, item breakdown, pickup/operator/schedule details, fee summary, operator collection notes/proof, recycling summary, cancel request (for eligible statuses) and Pay Now / Retry Payment actions.
- **Stripe payments** — create Checkout Session, success verification page (`/dashboard/payments/success`), cancel/retry page (`/dashboard/payments/cancel`) and payment history (`/dashboard/payments`).
- **Payment history** — paginated table with status badges and a details modal showing transaction info, request summary and Stripe gateway metadata.
- **Profile management** — update name, phone and avatar (upload/preview/remove via Cloudinary), with read-only email and role badge. Available at `/dashboard/profile` and `/profile`.

### 🚛 Operator
- **Operator dashboard (`/operator/dashboard`)** — assigned-pickup KPIs, monthly/breakdown charts and recent requests.
- **Assigned Requests (`/operator/requests`)** — schedule confirmed pickup windows and record collections with per-item actual weights, optional collection proof image and notes.
- **Waste Recycling (`/operator/recycling`)** — split each collected item into recyclable/non-recyclable weights (validated to match the collected total), record the recycling center and complete the request.
- **Role-scoped navigation** with live notifications for assignments and workflow updates.

### 🛡️ Admin
- **Admin dashboard (`/admin/dashboard`)** — platform-wide analytics: KPIs, monthly request/revenue charts, recycling split and status breakdowns (Recharts).
- **Collection Requests (`/admin/requests`)** — review all requests, approve with operator assignment, reassign active pickups and reject with a reason; detail dialog with full request context.
- **Operators (`/admin/operators`)** — create field-operator accounts with temporary passwords, edit contact details/availability, toggle active status, search/filter and remove accounts.
- **Waste Categories (`/admin/categories`)** — create, edit, activate/deactivate and delete categories with image upload, pricing, descriptions and accepted examples; changes appear immediately on public pages.
- **Service Areas (`/admin/areas`)** — create, edit, activate/deactivate and delete service areas used by pickup requests and the public area checker.
- **Live notifications** for new requests, payments and workflow events.

### 🤖 AI Recycling Assistant (Gemini)
- Floating **Eco AI Assistant** available to visitors and customers (hidden inside operator/admin workspaces).
- Answers waste-sorting and recycling questions through the backend `POST /api/ai/chat` endpoint (Google Gemini).
- Starter prompts, conversation history, typing indicator, clear-chat control, keyboard/Escape handling and friendly error states.

### 💳 Stripe Payments
- Customer-initiated **Stripe Checkout** sessions created by the backend.
- **Server-verified payments** — the success page verifies the Checkout Session before showing confirmation; failures surface a retry path.
- **Payment history** with per-payment detail modal and gateway/transaction metadata.
- Backend webhook support keeps payment statuses in sync.

### 🔔 In-App Notifications
- Navbar **notification bell** with unread badge and popover panel.
- Mark individual or all notifications as read, relative timestamps and retryable error handling.
- Covers request approvals, schedules, collections, payments and recycling updates.

### 🔐 Authentication & Security
- **Better Auth** integration — email/password and Google OAuth sessions.
- **JWT Bearer authentication** handled centrally by `src/lib/api.ts`, including token caching, expiry checks and automatic refresh/retry on `401`.
- **Role-based route protection** via `ProtectedRoute` (`CUSTOMER`, `OPERATOR`, `ADMIN`) with dedicated access-denied and unauthorized pages.
- Role and active-status authority always comes from the backend (`/api/auth/me` + `/api/profile`).

---

## 🧱 Tech Stack

| Category | Technology | Version |
| --- | --- | --- |
| Framework | [Next.js](https://nextjs.org/) (App Router, Turbopack, Cache Components, Partial Prefetching, React Compiler) | `16.5.3` |
| UI Runtime | [React](https://react.dev/) / React DOM | `19.3.1` |
| Language | [TypeScript](https://www.typescriptlang.org/) | `5.x` |
| Styling | [Tailwind CSS](https://tailwindcss.com/) (v4, via `@tailwindcss/turbopack`) | `4.3.3` |
| Component Library | [shadcn/ui](https://ui.shadcn.com/) + [Radix UI](https://www.radix-ui.com/) primitives (`radix-ui`) | `4.24.x` |
| Animation | [Framer Motion](https://motion.dev/) | `15.0.3` |
| Charts | [Recharts](https://recharts.org/) | `3.11.3` |
| Authentication | [Better Auth](https://www.better-auth.com/) (`better-auth/react`, JWT plugin) | `1.7.31` |
| Payments | [Stripe Checkout](https://stripe.com/) (via backend API) | — |
| AI Assistant | Google Gemini (via backend `/api/ai/chat`) | — |
| Forms & Validation | [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/) | `7.94.x` / `4.6.7` |
| Icons | [Lucide React](https://lucide.dev/) | `1.94.x` |
| Toasts | [Sonner](https://sonner.emilkowal.ski/) | `2.0.8` |
| Media Uploads | Cloudinary (through backend `/api/uploads/image`) | — |
| Linting | ESLint (`eslint-config-next`) | `10.x` |

---

## 📁 Project Structure

```text
client/
├── public/
│   └── images/                     # Static illustrations (hero SVG, etc.)
├── src/
│   ├── app/                        # Next.js App Router pages & metadata
│   │   ├── layout.tsx              # Root layout: fonts, providers, navbar, footer
│   │   ├── page.tsx                # Public home / landing page
│   │   ├── about/                  # About EcoCollect
│   │   ├── services/               # Live collection services catalog
│   │   ├── waste-categories/       # Category explorer + service areas
│   │   ├── privacy/ | terms/       # Legal pages
│   │   ├── login/ | register/      # Email/password + Google auth
│   │   ├── auth/callback/          # Google OAuth callback handler
│   │   ├── unauthorized/ | access-denied/
│   │   ├── profile/                # Shared profile page (all roles)
│   │   ├── dashboard/              # Customer area
│   │   │   ├── page.tsx            # Customer dashboard
│   │   │   ├── request-pickup/     # 5-step pickup wizard
│   │   │   ├── requests/           # Request list
│   │   │   │   └── [id]/           # Request details + timeline
│   │   │   ├── payments/           # Payment history
│   │   │   │   ├── success/        # Session verification
│   │   │   │   └── cancel/         # Retry payment
│   │   │   └── profile/            # Role-aware profile workspace
│   │   ├── operator/               # Operator area
│   │   │   ├── dashboard/          # Operator analytics overview
│   │   │   ├── requests/           # Assigned requests, schedule & collect
│   │   │   └── recycling/          # Recycling weights & completion
│   │   └── admin/                  # Admin area
│   │       ├── dashboard/          # Platform analytics
│   │       ├── requests/           # Approve / assign / reassign / reject
│   │       ├── operators/          # Operator account management
│   │       ├── categories/         # Waste category CRUD
│   │       └── areas/              # Service area CRUD
│   ├── components/
│   │   ├── ai/                     # AiChatbot (Gemini assistant)
│   │   ├── auth/                   # LoginForm, RegisterForm, OAuthCallback, ProtectedRoute
│   │   ├── categories/             # CategoryExplorer, CategoryImage
│   │   ├── dashboard/              # Role dashboards, views, forms, shell, charts, notifications
│   │   ├── home/                   # Hero and landing sections
│   │   ├── layout/                 # Navbar, Footer, PageHero, Container, BrandLogo
│   │   ├── providers/              # AppProviders, AuthProvider
│   │   ├── services/               # ServicesCatalog
│   │   ├── shared/                 # Reusable UI blocks (CtaBanner, Reveal, ErrorState, ...)
│   │   └── ui/                     # shadcn/ui primitives (Button, Dialog, Sheet, ...)
│   ├── lib/
│   │   ├── api.ts                  # Typed fetch wrapper (JWT, refresh, errors, FormData)
│   │   ├── auth-client.ts          # Better Auth client (base URL, JWT + custom fields)
│   │   ├── auth-helpers.ts         # OAuth helpers
│   │   ├── format.ts               # Currency, weight, date, relative-time formatters
│   │   ├── request-status.ts       # Status metadata, time slots, cancellable states
│   │   ├── request-utils.ts        # Request display helpers
│   │   ├── roles.ts                # Role constants + dashboard paths
│   │   ├── site.ts                 # Brand, navigation, contact and social config
│   │   ├── uploads.ts              # Image validation + Cloudinary upload helpers
│   │   ├── utils.ts                # `cn` class-name utility
│   │   └── validations.ts          # Shared Zod schemas
│   └── types/
│       └── index.ts                # Shared domain & API response types
├── next.config.ts                  # cacheComponents, partialPrefetching, reactCompiler, Turbopack, /api proxy rewrite
├── components.json                 # shadcn/ui configuration
├── eslint.config.mjs
└── tsconfig.json
```

---

## ⚙️ Environment Variables

Create a `.env.local` file in the project root:

```bash
# Optional override for the backend API base URL.
# Leave unset (recommended) to use same-origin requests proxied by Next.js.
# NEXT_PUBLIC_API_URL=

# Public site URL used for metadata / Open Graph (optional, defaults to http://localhost:3000)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Note:** Only `NEXT_PUBLIC_*` variables belong in the frontend. Stripe secret keys, MongoDB credentials, Cloudinary secrets, Gemini keys and Better Auth secrets live exclusively in the backend `server/.env`.

### Same-origin API proxy

`next.config.ts` proxies all `/api/:path*` requests to `https://waste-server.vercel.app/api/:path*`. With `NEXT_PUBLIC_API_URL` empty, Better Auth and the API client call the same origin as the frontend, so session cookies (and the OAuth `state` cookie) are first-party. This prevents Better Auth's `state_mismatch` error during Google sign-in and works without backend CORS configuration.

To point the frontend at a local backend instead, set `NEXT_PUBLIC_API_URL=http://localhost:5000` and update the rewrite destination in `next.config.ts` accordingly (the local backend must allow the frontend origin as a trusted origin).

---

## 🚀 Local Setup

### Prerequisites
- **Node.js 20+** and **npm**
- **EcoCollect backend** (Express + MongoDB) with valid environment variables — either reachable through the `/api` rewrite target (`https://waste-server.vercel.app`) or a local backend at `http://localhost:5000`.

### 1. Install dependencies

```bash
cd client
npm install
```

### 2. Configure environment

```bash
# create .env.local in the project root
# Leave NEXT_PUBLIC_API_URL empty to use the same-origin /api proxy
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> If you prefer a single file for local development, the same variables can live in `.env`.

### 3. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Production build

```bash
npm run build
npm run start
```

### Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js dev server (Turbopack) |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

### Backend quick reference

The backend repository lives alongside the client (`../server`). Before exploring the dashboards, make sure:

```bash
# in ../server
npm install
npm run seed:admin     # creates the initial ADMIN account (idempotent)
npm run seed:catalog   # optional: seed demo waste categories + service areas
npm run dev
```

---

## 🔑 Demo Accounts

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Admin** | `admin@smartwaste.local` | `Admin@12345` | Default development admin created by `npm run seed:admin` in the backend |
| **Operator** | `operator@ecocollect.com` | `Operator@12345` | Placeholder — create an operator from **Admin → Operators** |
| **Customer** | `customer@ecocollect.com` | `Customer@12345` | Placeholder — register a new customer account via `/register` or Google |

> ⚠️ These credentials are for local/demo use only. Never use default passwords or share real credentials in production.

---

## 🔌 Backend API Integration

All requests go through `src/lib/api.ts`, which resolves the base URL (`NEXT_PUBLIC_API_URL`, defaulting to the same-origin `/api` proxy), attaches the Better Auth JWT, handles JSON/FormData bodies and surfaces backend error messages as `ApiError`.

| Area | Key Endpoints |
| --- | --- |
| Public catalog | `GET /api/public/categories`, `GET /api/public/areas` |
| Auth | Better Auth (`/api/auth/*`), `GET /api/auth/me` |
| Profile | `GET /api/profile`, `PATCH /api/profile` |
| Uploads | `POST /api/uploads/image` (multipart `image`, max 5 MB) |
| Customer | `GET /api/customer/analytics`, `GET/POST /api/customer/requests`, `GET /api/customer/requests/:id`, `PATCH /api/customer/requests/:id/cancel` |
| Payments | `POST /api/payments/create-checkout-session`, `POST /api/payments/verify-session`, `GET /api/payments/my`, `GET /api/payments/:id` |
| Operator | `GET /api/operator/analytics`, `GET /api/operator/requests`, `POST /api/operator/requests/:id/schedule`, `/collect`, `/recycling` |
| Admin | `GET /api/admin/analytics`, CRUD for `/api/admin/requests`, `/api/admin/operators`, `/api/admin/categories`, `/api/admin/areas` |
| Notifications | `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `PATCH /api/notifications/read-all` |
| AI assistant | `POST /api/ai/chat` |

---

## 👨‍💻 Developer

**Md. Rabbi Ghorami**

- GitHub: [@rabbi-cpu](https://github.com/rabbi-cpu)
- Project: **EcoCollect — Smart Waste Collection & Recycling Platform**

---

<p align="center">Built with 💚 for cleaner neighborhoods and a greener planet.</p>
