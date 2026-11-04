# INKLORE — Agent Directives & Architecture

## 1. Brand System & Visual Identity
- **Brand Name:** INKLORE
- **Tagline:** Every story leaves a mark.
- **Positioning:** Thoughtfully curated digital bookstore inspired by independent bookstores, literary magazines, and contemporary editorial design.
- **Palette:**
  - Paper Ivory: `#F7F2E9` (`bg-paper`)
  - Charcoal: `#242321` (`text-charcoal`, primary text / dark accents)
  - Deep Burgundy: `#7E2939` (`text-burgundy`, `bg-burgundy`, primary action / branding)
  - Muted Parchment: `#B7A58B` (`border-parchment`, subtle badges)
  - Secondary Text: `#75695D` (`text-secondaryText`)
  - White Surfaces: `#FFFFFF` (`bg-white`)
  - Subtle Borders: `#DDD5C9` (`border-subtleBorder`)
- **Typography:**
  - Headings: DM Serif Display / Georgia / Editorial Serif
  - UI / Body: Inter / System Sans-Serif
- **Design Philosophy:** Restrained, literary, intentional hierarchy, authentic book cover imagery, zero generic AI tropes (no purple-blue glows, glassmorphism, or fake ratings).

## 2. Technical Architecture
- **Framework:** Next.js (App Router), React 18, TypeScript (strict mode).
- **Styling:** Tailwind CSS with custom editorial tokens.
- **Database & Auth:** Supabase PostgreSQL with Row Level Security (RLS) + resilient fallback data layer so the app runs fully both with live Supabase credentials and in self-contained demonstration mode.
- **Validation:** Zod schemas for all user inputs, checkout forms, and review submissions.
- **Testing:** Vitest for unit & integration tests, Playwright for critical user journeys.
- **Payments:** Server-verified Razorpay test mode integration with explicit demo checkout fallback.

## 3. Directory Structure
```
src/
├── app/                  # Next.js App Router pages and API routes
│   ├── layout.tsx        # Root layout with fonts, navigation, footer, cart provider
│   ├── page.tsx          # Editorial homepage
│   ├── books/            # Catalog and dynamic [id] book detail pages
│   ├── cart/             # Shopping cart page
│   ├── checkout/         # Server-validated checkout & payment confirmation
│   ├── account/          # Customer profile, orders, and wishlist
│   ├── admin/            # Protected administration dashboard
│   └── api/              # Secure endpoints for orders, reviews, payments
├── components/           # Reusable UI primitives & editorial components
│   ├── ui/               # Buttons, badges, inputs, dialogs
│   ├── layout/           # Navbar, Footer, MobileNav
│   ├── books/            # BookCard, BookGrid, BookFilter, RatingStars
│   ├── cart/             # CartDrawer, CartItemRow, OrderSummary
│   └── review/           # ReviewList, ReviewForm
├── lib/                  # Core utilities & services
│   ├── supabase/         # Supabase client, server helpers, and RLS definitions
│   ├── db/               # Unified data repository with local fallback
│   ├── data/             # Curated seed catalog & editorial picks
│   ├── recommendations/  # Explainable content-based recommendation engine
│   └── utils/            # Formatting, currency, and validation helpers
└── types/                # TypeScript interfaces (Book, Order, User, Review)
```

## 4. Security & Business Logic Rules
1. **Never trust client prices:** Totals, discounts, taxes, and shipping are always computed on the server.
2. **Server-side stock check:** Inventory is verified at checkout time before creating an order.
3. **Data Protection:** Passwords, tokens, and raw payment card data are never exposed or stored in plain text.
4. **Authorizations:** Admin routes and review mutations strictly enforce user ownership and role checks.
5. **No Hallucinated Data:** Only authentic ratings, confirmed reviews, and real catalog metadata are displayed.

## 5. Testing & Verification Standards
- Unit tests verify search/filtering, pricing algorithms, recommendation logic, and order creation.
- Visual inspection verifies responsive breakpoints (mobile, tablet, desktop) and WCAG AA contrast.
