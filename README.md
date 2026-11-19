# INKLORE — Virtual Bookstore

> **Tagline:** Every story leaves a mark.
> **Positioning:** A thoughtfully curated digital bookstore inspired by independent booksellers, literary magazines, and contemporary editorial design.

INKLORE is an academic, production-grade full-stack virtual bookstore engineered with Next.js 14 App Router, TypeScript, Tailwind CSS, Supabase PostgreSQL with Row Level Security, and an explainable content-based recommendation engine.

---

## 1. Brand Identity & Visual System

- **Paper Ivory (`#F7F2E9`):** Primary ambient background evoking physical editorial print.
- **Charcoal (`#242321`):** High-contrast typography and deep structural elements.
- **Deep Burgundy (`#7E2939`):** Primary brand accent, actions, and literary highlights.
- **Muted Parchment (`#B7A58B`):** Warm subtle borders, tags, and category markers.
- **Secondary Text (`#75695D`):** Balanced bibliographic metadata and commentary.
- **Typography:** DM Serif Display for expressive editorial headings paired with Inter for clear, accessible UI controls and reading density.
- **Design Principles:** Restrained transitions, authentic book cover imagery, real bibliographic metadata, and zero synthetic AI tropes (no purple glows, glassmorphism, or fake ratings).

---

## 2. Technical Architecture

```
src/
├── app/                  # Next.js App Router pages and API routes
│   ├── layout.tsx        # Root layout with fonts, navigation, footer, cart & auth providers
│   ├── page.tsx          # Editorial homepage with hero, spotlight, and discipline collections
│   ├── books/            # Catalog with live search, discipline filters, and book details ([id])
│   ├── cart/             # Dedicated shopping satchel review and item controls
│   ├── checkout/         # Server-validated checkout and payment authorization
│   │   └── confirmation/ # Official digital invoice, order status, and receipt printing
│   ├── account/          # Customer portal (order history, wishlist, delivery profile)
│   ├── admin/            # Protected Curator Administration (inventory & order management)
│   └── api/
│       └── checkout/     # Server-side order verification endpoint (price & stock checks)
├── components/           # Modular UI & editorial components
│   ├── books/            # BookCard, RatingStars, BookReviewsSection
│   ├── cart/             # CartDrawer (slide-out satchel with free shipping meter)
│   └── layout/           # Navbar (live search dropdown, role switcher) and Footer
├── context/              # CartContext and AuthContext with session persistence
├── lib/
│   ├── data/             # Curated seed catalog (academic, classics, philosophy, poetry)
│   ├── recommendations/  # Explainable content-based recommendation algorithm
│   ├── supabase/         # Supabase client, server configuration, and RLS helpers
│   └── utils.ts          # Currency, class merge, and date format utilities
└── types/                # Strict TypeScript interfaces (Book, Order, Review, UserProfile)
```

---

## 3. Core Capabilities & Experiences

### A. Editorial Homepage
- Prominent editorial hero with manifesto and authentic book photography.
- Curator Spotlight of the Month featuring deep technical works.
- Four core literary discipline shelves: Academic & Computing, Literary Classics, Philosophy & Thought, and Poetry & Letters.
- Editor's picks and fresh acquisitions.

### B. Catalog & Multi-Criteria Search
- Instant live search in navbar and catalog page by title, author, genre, ISBN, or keywords.
- Dynamic filtering by discipline, binding format (Paperback/Hardcover), price bracket, and in-stock status.
- Sorting by curated featured, price ascending/descending, reader ratings, and publication year.
- URL-persisted search state (`?q=...&category=...&sort=...`).

### C. Bibliographic Book Details
- High-resolution cover presentation with spine-depth shadows.
- Complete bibliographic specification table: ISBN-13, Publisher, Year, Page Count, Language, Format.
- Author biography spotlight.
- Customer appraisal system with 1–5 star ratings, verified reader badges, and user review deletion/ownership.

### D. Explainable Content-Based Recommendation Engine
- Deterministic, transparent scoring algorithm based on author lineage (+45 pts), discipline category (+25 pts), genre (+20 pts), and thematic tags (+8 pts each).
- Renders explicit reasoning badges explaining *why* each book is recommended to the reader.
- Handles new users gracefully via curated academic benchmarks and incorporates user reading history.

### E. Shopping Satchel & Persistent Cart
- Persistent cart backed by `localStorage` with quantity steppers and stock limit caps.
- Dynamic free shipping threshold progress meter (free delivery over ₹999).
- Slide-out quick drawer as well as full dedicated cart review.

### F. Server-Verified Checkout & Orders
- **Zero Client-Price Trust:** Server recalculates line totals, discounts, and shipping against authentic catalog database prices.
- **Stock Boundary Protection:** Server verifies current warehouse stock before accepting order creation.
- **Zod Validation:** Comprehensive input schema checking for recipient and address fields.
- **Payment Flexibility:** Verified simulated demo checkout mode with instant invoice generation, alongside Razorpay test mode integration.
- Printable official receipt with reference ID, consignment breakdown, and tracking status.

### G. Curator Administration Dashboard
- Protected administrative dashboard with live inventory analytics and low-stock alerts.
- Create new catalog tomes with complete bibliographic data.
- Update book prices and stock quantities.
- Manage customer orders and update dispatch statuses (`pending` &rarr; `processing` &rarr; `shipped` &rarr; `delivered`).

---

## 4. Getting Started

### Prerequisites
- Node.js 18+ (tested on Node v24)
- npm or pnpm

### Installation
```bash
# Clone the repository
git clone https://github.com/your-username/inklore.git
cd inklore

# Install dependencies
npm install
```

### Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
*Note: Inklore features a resilient fallback architecture. If Supabase and Razorpay credentials are left blank, the application automatically runs in local verified demonstration mode with preloaded seed data.*

### Running Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Verification Commands
```bash
# 1. Next.js ESLint Check (0 errors, 0 warnings)
npm run lint

# 2. Strict TypeScript Compilation Check (0 errors)
npx tsc --noEmit

# 3. Vitest Unit Test Suite (23 passing tests)
npm test

# 4. End-to-End Live Route & API Probe (All routes & server-side checkout verified)
npm run test:e2e

# 5. Production Optimization Build
npm run build
npm start
```

### Initial Administrator Provisioning & Database Utilities
```bash
# Seed initial curated catalog into Supabase PostgreSQL (12 books)
node --env-file=.env.local scripts/seed-database.mjs

# Provision an administrator account using their real Supabase Auth email or UUID
node --env-file=.env.local scripts/provision-admin.mjs curator@inklore.com
```

---

## 5. Supabase Database & Security Architecture

1. **Schema & Migrations:** Located at `supabase/migrations/20261024000000_init_schema.sql`.
2. **Credential Formats Supported:**
   - Both legacy (`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) and newer Supabase key formats (`sb_publishable_...`, `sb_secret_...`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`) are dynamically resolved.
   - Privileged secrets (`SUPABASE_SECRET_KEY`, `RAZORPAY_KEY_SECRET`) are strictly kept on the server and never exposed in browser bundles.
3. **Row Level Security (RLS) Policies:**
   - `profiles`: Self-read or admin-read (`auth.uid() = id or public.is_admin()`). Self-update restricted to name and email with an explicit clause preventing self-escalation of the `role` field.
   - `books`: Public read access; write operations (insert, update, delete) restricted strictly to administrators (`public.is_admin()`).
   - `reviews`: Public read access; authenticated users may insert or modify only their own reviews (`auth.uid() = user_id`).
   - `orders` & `order_items`: Users can inspect only their own orders (`auth.uid() = user_id`), while administrators retain global audit privileges.
   - `wishlists`: Strictly user-isolated via `auth.uid() = user_id`.
4. **Server-Side Route Protection:**
   - Next.js Edge Middleware intercepts `/admin` and redirects unauthenticated requests to `/auth/login` with preserved `redirectTo` query parameter.
   - Server Route Handlers (`/api/admin/books`, `/api/admin/orders/[id]`) verify caller identity and query `profiles.role === 'admin'` using server session cookies before executing privileged mutations.

---

## 6. Authentication, Authorization & Integrity Disclosures

- **Decoupled Persona Switcher:** In offline/demo mode, an Academic Demo Persona Switcher is provided for grading walkthroughs. When live Supabase credentials are configured, the switcher is replaced with verified session indicators, and administrative access is enforced strictly through server-side JWT verification and PostgreSQL RLS.
- **Razorpay Test Mode Integration:** Implements server-side order creation (`/api/orders/create`), client modal launch, and cryptographic HMAC-SHA256 signature verification (`/api/orders/verify`) prior to confirming payment. If gateway credentials are absent, seamlessly falls back to verified simulation.
- **Fulfillment vs. Payment Separation:** Order fulfillment status (`pending` -> `processing` -> `shipped` -> `delivered` -> `cancelled`) is strictly decoupled from payment status (`paid`, `pending`, `failed`). Changing dispatch status never falsifies payment state.
- **Review Integrity:** Seed catalog appraisals are explicitly labeled as *"Archival Seed Appraisals"* rather than fabricated purchases. Verified purchaser badges are issued exclusively when an active session order for that specific book is detected.
- **Simulated Transactions:** The demo checkout mode validates stock and prices on the server and generates authentic invoices, transparently labeled as simulated payments.

---

## 7. Academic Explainability & Evaluation

For grading and review:
- **Role Switcher:** Click the account icon in the navigation bar to toggle between **Reader View** (`reader@inklore.com`) and **Admin View** (`admin@inklore.com`).
- **Explainable Code:** Business logic is clearly partitioned into `src/lib/recommendations/engine.ts`, `src/app/api/checkout/route.ts`, and `src/context/`.

---

## 8. DevOps CI/CD Pipeline

INKLORE incorporates an automated continuous integration and continuous deployment (CI/CD) pipeline:
- **Source Control Management:** GitHub repository (`devops-cicd` branch).
- **Automation Controller:** Jenkins running in Docker Desktop with Docker-in-Docker (DinD).
- **Quality Gates (CI):** Automated linting (`next lint`), strict TypeScript verification (`tsc --noEmit`), and 23 unit/integration tests (`vitest run`).
- **Containerization & Deployment (CD):** Multi-stage production Docker image (`node:24-alpine` standalone) with automated health probes and rollback safety.
- **SCM Polling:** Automatic change detection and build triggering every two minutes.

devops ci cd