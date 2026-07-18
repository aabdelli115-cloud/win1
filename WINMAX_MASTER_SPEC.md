# WinMax — Master Specification

> **Single source of truth** for the WinMax project.  
> All architectural, design, and development decisions must align with this document.  
> When in doubt, consult this spec before writing code.

---

## Table of Contents

1. [Vision](#1-vision)
2. [Project Goals](#2-project-goals)
3. [Target Market](#3-target-market)
4. [Internationalization](#4-internationalization)
5. [Tech Stack](#5-tech-stack)
6. [Coding Standards](#6-coding-standards)
7. [Folder Architecture](#7-folder-architecture)
8. [Design System](#8-design-system)
9. [Component Rules](#9-component-rules)
10. [Naming Conventions](#10-naming-conventions)
11. [Git Workflow](#11-git-workflow)
12. [Roadmap](#12-roadmap)
13. [Future Modules](#13-future-modules)

---

## 1. Vision

**WinMax** is a modern ecommerce platform built for the Algerian market — cleaner, faster, and more scalable than legacy alternatives. It empowers merchants to launch, manage, and grow online stores with a premium experience that rivals global platforms like Shopify and YouCan, while being deeply localized for Algeria.

**Tagline:** Commerce, elevated.

**Core promise:**

- **Speed** — Sub-second storefronts, optimized checkout, edge-ready architecture.
- **Elegance** — Premium UI/UX that reflects a billion-dollar startup standard.
- **Localization** — Arabic-first, RTL-native, Algerian currency and business context.
- **Scalability** — Component-based, modular architecture ready for enterprise growth.

WinMax is not just a storefront builder. It is the commerce infrastructure layer for Algerian businesses going digital.

---

## 2. Project Goals

### Primary Goals

| Goal | Description |
|------|-------------|
| **UI/UX foundation** | Production-ready marketing, auth, and dashboard shells before backend integration |
| **Multilingual from day one** | Arabic default, French and English prepared; no hardcoded user-facing text |
| **RTL-first design** | Layout, typography, and interactions work natively in right-to-left |
| **Design system** | Reusable, documented components with consistent tokens and behavior |
| **Clean architecture** | Scalable folder structure, separation of concerns, App Router best practices |
| **Algerian market fit** | DA pricing, local contact context, culturally appropriate copy |

### Non-Goals (Current Phase)

- Database connections or ORM integration
- Payment gateway implementation
- Authentication provider wiring
- Fake or mock business data in production UI
- Business logic beyond UI state (forms show informational feedback only)

### Success Criteria

- A merchant landing on `/` sees Arabic RTL content by default
- Language switch preserves route without component rebuild
- All pages render from translation files in `messages/{locale}/`
- Dashboard and admin shells exist as prepared layouts with empty states
- Codebase passes lint, typecheck, and build without errors

---

## 3. Target Market

### Geography

**Primary:** Algeria (all 58 wilayas)

**Future expansion:** Maghreb (Tunisia, Morocco), Francophone Africa, MENA

### Audience

| Segment | Needs |
|---------|-------|
| **Small merchants** | Quick store launch, simple pricing, mobile-first |
| **Growing brands** | Multi-channel, analytics, custom domain |
| **Enterprises** | SLA, dedicated support, custom integrations, white-label |

### Market Context

- High mobile usage — mobile-first is mandatory
- Arabic and French are primary languages of commerce and support
- Algerian Dinar (DA) is the default currency display
- Cash-on-delivery and local payment methods will be future priorities
- Trust, clarity, and professional design drive conversion

### Domain & Brand

- **Product name:** WinMax
- **Primary domain (planned):** `winmax.dz`
- **Support email (planned):** `hello@winmax.dz`

---

## 4. Internationalization

### Language Strategy

| Locale | Language | Direction | URL Prefix | Status |
|--------|----------|-----------|------------|--------|
| `ar` | Arabic | RTL | None (default) | **Active — default** |
| `fr` | French | LTR | `/fr` | Prepared |
| `en` | English | LTR | `/en` | Prepared |

### Rules

1. **Default language is Arabic.** The root URL (`/`) serves Arabic content with RTL layout.
2. **RTL by default.** Design and CSS use logical properties (`start`/`end`, `ms`/`me`, `border-s`/`border-e`). Physical `left`/`right` are avoided unless explicitly overridden for LTR locales.
3. **No hardcoded user-facing text.** All copy lives in `messages/{locale}/*.json`.
4. **Namespace-based translations.** One JSON file per feature area (e.g. `landing.json`, `auth.json`).
5. **Locale-aware navigation.** Use `@/shared/i18n/navigation` (`Link`, `useRouter`, `usePathname`) — never raw `next/link` for internal routes.
6. **Language switching must not rebuild components.** Route is preserved; only locale and messages change.
7. **Fonts per locale:** Cairo for Arabic, Inter for French and English.

### Translation File Structure

```
messages/
├── ar/                 # Default — must be complete before other locales
│   ├── common.json
│   ├── metadata.json
│   ├── nav.json
│   ├── footer.json
│   ├── landing.json
│   ├── pricing.json
│   ├── features.json
│   ├── contact.json
│   ├── auth.json
│   ├── dashboard.json
│   ├── admin.json
│   └── notFound.json
├── fr/                 # Mirror structure of ar/
└── en/                 # Mirror structure of ar/
```

### i18n Configuration

```
shared/i18n/
├── config.ts           # Locales, directions, namespace registry
├── routing.ts          # next-intl routing (localePrefix: as-needed)
├── request.ts          # Server-side message loading
├── navigation.ts       # Locale-aware navigation exports
└── types.ts            # Type-safe message keys
```

### Adding a New Language

1. Create `messages/{locale}/` with all namespace files
2. Add locale to `locales` array in `shared/i18n/config.ts`
3. Add direction and label in `localeDirection` and `localeLabels`
4. Update `middleware.ts` matcher if required
5. Extend `shared/i18n/types.ts` (types derive from Arabic as source)

### Adding New Translatable Content

1. Add keys to **all** locale files under the appropriate namespace
2. Register namespace in `messageNamespaces` (`shared/i18n/config.ts`)
3. Extend `shared/i18n/types.ts`
4. Use `getTranslations("namespace")` (server) or `useTranslations("namespace")` (client)

---

## 5. Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| UI library | React 19 |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui (New York style) |
| i18n | next-intl |
| Animation | Framer Motion |
| Icons | Lucide React |
| Toasts | Sonner |
| Fonts | Inter + Cairo (Google Fonts) |

---

## 6. Coding Standards

### General Principles

1. **Minimize scope** — Smallest correct diff; no unrelated changes
2. **No over-engineering** — Solve the current problem; avoid premature abstraction
3. **Follow existing conventions** — Match surrounding code style and patterns
4. **Self-documenting code** — Comments only for non-obvious business or technical logic
5. **No fake data** — UI shells use empty states; no mock product lists or analytics

### TypeScript

- `strict: true` — no implicit any
- Prefer explicit types for public APIs and shared utilities
- Use `as const` for configuration objects
- Derive types from config (`typeof siteConfig`, message namespace types)

### React & Next.js

- **Server Components by default** — add `"use client"` only when needed (state, effects, browser APIs)
- **Colocate client boundaries** — split into `*-client.tsx` when a page needs both metadata (server) and interactivity (client)
- Call `setRequestLocale(locale)` in every `[locale]` page for static generation
- Use `generateMetadata` with `getTranslations` for localized SEO
- Never import server-only modules into client components

### Styling

- Tailwind utility classes; use `cn()` from `@/shared/lib/utils` for conditional classes
- Design tokens from `shared/config/design-tokens.ts` and CSS variables in `app/globals.css`
- RTL: prefer logical utilities (`ps-4`, `text-start`, `border-e`) over physical (`pl-4`, `text-left`, `border-r`)
- Directional icons (arrows, chevrons): apply `rtl:rotate-180` where appropriate

### i18n in Code

```tsx
// Server Component
import { getTranslations } from "next-intl/server";
const t = await getTranslations("landing");

// Client Component
import { useTranslations } from "next-intl";
const t = useTranslations("nav");

// Navigation
import { Link } from "@/shared/i18n/navigation";
```

### File Organization

- One primary export per file for components
- Barrel exports via `index.ts` in feature folders
- Non-translatable config in `shared/config/` (URLs, route paths, icons)
- Translatable copy **never** in `site.ts` or component strings

### Quality Gates

```bash
npm run lint        # ESLint — must pass
npm run typecheck   # TypeScript — must pass
npm run build       # Production build — must pass
npm run format:check  # Prettier — must pass before merge
```

---

## 7. Folder Architecture

```
winmax/
├── app/
│   ├── layout.tsx              # Root passthrough layout
│   ├── globals.css             # Design tokens, RTL utilities, theme
│   └── [locale]/               # All locale-scoped routes
│       ├── layout.tsx          # html lang/dir, fonts, i18n provider
│       ├── page.tsx            # Landing
│       ├── not-found.tsx
│       ├── pricing/
│       ├── features/
│       ├── contact/
│       ├── (auth)/             # login, register, forgot-password
│       ├── (dashboard)/        # User dashboard shell
│       └── (admin)/            # Admin panel shell
│
├── components/
│   ├── ui/                     # Design system primitives
│   ├── layout/                 # Navbar, Footer, Sidebar, LanguageSwitcher
│   ├── marketing/              # Hero, FeaturesGrid, PricingCards, CtaSection
│   └── auth/                   # AuthLayout
│
├── messages/                   # Translation files (ar, fr, en)
│
├── shared/
│   ├── config/
│   │   ├── site.ts             # Non-translatable routes, links, nav structure
│   │   └── design-tokens.ts    # Colors, spacing, typography classes
│   ├── i18n/                   # next-intl configuration
│   ├── lib/                    # utils, fonts, motion variants
│   ├── hooks/
│   └── types/
│
├── middleware.ts               # Locale detection and routing
├── next.config.ts
├── WINMAX_MASTER_SPEC.md       # This file
└── README.md
```

### Layer Responsibilities

| Layer | Responsibility |
|-------|------------------|
| `app/[locale]/` | Routes, page composition, metadata |
| `components/ui/` | Stateless, reusable UI primitives |
| `components/layout/` | Global chrome (nav, footer, sidebar) |
| `components/marketing/` | Marketing page sections |
| `components/auth/` | Auth-specific layouts |
| `messages/` | All user-facing copy |
| `shared/config/` | Static configuration (no translatable strings) |
| `shared/i18n/` | Locale routing, navigation, types |
| `shared/lib/` | Pure utilities, no UI |

### Planned Future Layers (Not Yet Implemented)

```
features/           # Feature modules (products, orders, checkout)
entities/           # Domain models and types
infrastructure/     # API clients, auth adapters, payment gateways
supabase/           # Database migrations (when connected)
tests/              # Unit, integration, e2e
docs/               # Extended documentation
```

---

## 8. Design System

### Design Principles

1. **Premium and luxurious** — High-end SaaS aesthetic
2. **Modern and minimal** — Clean layouts, generous whitespace
3. **Fast** — Lightweight animations, optimized assets
4. **Responsive** — Mobile-first, scales to desktop
5. **Accessible** — Semantic HTML, ARIA labels from translations, keyboard navigation
6. **Consistent** — Tokens drive all visual decisions

### Visual Language

- **Glassmorphism** — Navbar, overlays (`glass`, `glass-card` utilities)
- **Rounded corners** — `rounded-xl` to `rounded-3xl` for cards and containers
- **Soft shadows** — Layered depth without harsh edges
- **Gradient accents** — Primary-to-accent gradients for CTAs and highlights
- **Micro-animations** — Framer Motion for page transitions and staggered reveals

---

## 9. Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| **Primary** | `#2563EB` | Buttons, links, active states, focus rings |
| **Secondary** | `#0F172A` | Headings, dark surfaces, footer text |
| **Background** | `#F8FAFC` | Page background |
| **Card** | `#FFFFFF` | Cards, modals, elevated surfaces |
| **Accent** | `#06B6D4` | Badges, highlights, gradient end-stop |
| **Muted** | `#F1F5F9` | Subtle backgrounds, disabled areas |
| **Muted Foreground** | `#64748B` | Secondary text, placeholders |
| **Border** | `#E2E8F0` | Dividers, input borders |
| **Destructive** | `#EF4444` | Errors, destructive actions |

### CSS Custom Properties

Defined in `app/globals.css` under `:root` and `.dark`. Components consume tokens via Tailwind (`bg-primary`, `text-secondary`, etc.) — never hardcode hex in components.

### Gradients & Effects

| Utility | Purpose |
|---------|---------|
| `gradient-primary` | CTA sections, logo backgrounds |
| `gradient-text` | Highlighted headline words |
| `shadow-soft` | Default card elevation |
| `shadow-soft-lg` | Modals, dropdowns |
| `shadow-primary` | Primary button glow |
| `glass` / `glass-card` | Frosted glass surfaces |

---

## 10. Typography

| Role | Font | Locales |
|------|------|---------|
| **Primary (Latin)** | Inter | `fr`, `en` |
| **Primary (Arabic)** | Cairo | `ar` |
| **Fallback** | system-ui, sans-serif | All |

### Scale

| Element | Classes |
|---------|---------|
| Display / H1 | `text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight` |
| H2 | `text-3xl sm:text-4xl font-bold tracking-tight` |
| H3 | `text-lg font-semibold` |
| Body | `text-base leading-relaxed text-muted-foreground` |
| Small / Caption | `text-sm text-muted-foreground` |
| Gradient headline | Base heading + `gradient-text` span |

### Rules

- Arabic pages use Cairo via `[lang="ar"]` / `[dir="rtl"]` body rules
- Headings use `text-secondary` (#0F172A)
- Body copy uses `text-muted-foreground`
- Use `text-balance` for multi-line headings where supported
- Line length: constrain prose to `max-w-2xl` for readability

---

## 11. Component Rules

### Design System Components (`components/ui/`)

| Component | Purpose |
|-----------|---------|
| `Button` | Actions — variants: default, outline, secondary, ghost, accent, glass |
| `Input` / `Textarea` | Form fields with error state |
| `Label` | Accessible form labels |
| `Card` | Content containers — optional `glass` mode |
| `Table` | Data tables with composable sub-components |
| `Dialog` / `Modal` | Overlays and confirmations |
| `Toast` | Notifications via Sonner |
| `Loading` / `LoadingDots` | Loading indicators |
| `Skeleton` | Placeholder loading states |
| `EmptyState` | Zero-data views |
| `Badge` | Status and label chips |

### Layout Components (`components/layout/`)

| Component | Purpose |
|-----------|---------|
| `Navbar` | Fixed marketing navigation + language switcher |
| `Footer` | Site footer with translated link groups |
| `Sidebar` | Collapsible dashboard/admin navigation |
| `LanguageSwitcher` | Locale select without route change |
| `MarketingLayout` | Navbar + main + Footer wrapper |
| `PageTransition` | Framer Motion page enter animation |

### Component Guidelines

1. **Props over hardcoding** — Text comes from translations; structural props from `siteConfig`
2. **Composition** — Prefer composable sub-components (Table, Card) over monolithic widgets
3. **Client boundary** — UI primitives that need hooks get `"use client"`; keep server where possible
4. **Accessibility** — All interactive elements have translated `aria-label` where visible label is insufficient
5. **RTL safety** — Use logical CSS; flip directional icons in RTL
6. **No business logic** — Components render UI only; no API calls in current phase
7. **Export via index** — Public API through `components/ui/index.ts` and feature `index.ts` files

### Page Composition Pattern

```
Page (server)
  └── setRequestLocale + generateMetadata
  └── MarketingLayout or AuthLayout or Dashboard shell
        └── PageTransition (marketing)
        └── Feature components (Hero, FeaturesGrid, etc.)
```

---

## 12. Naming Conventions

### Files & Folders

| Type | Convention | Example |
|------|------------|---------|
| Components | `kebab-case.tsx` | `language-switcher.tsx` |
| Client page splits | `*-client.tsx` | `contact-page-client.tsx` |
| Utilities | `kebab-case.ts` | `design-tokens.ts` |
| Route groups | `(group-name)/` | `(auth)/`, `(dashboard)/` |
| Locale segment | `[locale]/` | Dynamic locale param |
| Translation files | `camelCase.json` | `notFound.json` |

### Code

| Type | Convention | Example |
|------|------------|---------|
| Components | `PascalCase` | `PricingCards` |
| Functions / hooks | `camelCase` | `getDirection`, `useTranslations` |
| Constants | `camelCase` or `SCREAMING_SNAKE` | `defaultLocale`, `messageNamespaces` |
| Types / interfaces | `PascalCase` | `Locale`, `EmptyStateProps` |
| Translation namespaces | `camelCase` | `landing`, `notFound` |
| Translation keys | `camelCase` nested | `speedSection.items.loads` |
| CSS utilities | `kebab-case` | `shadow-soft-lg`, `gradient-text` |
| Route keys in config | `camelCase` | `forgotPassword`, `getStarted` |

### Git

| Type | Convention | Example |
|------|------------|---------|
| Branch | `type/short-description` | `feat/checkout-flow`, `fix/rtl-sidebar` |
| Commit | Conventional Commits | `feat(i18n): add French pricing translations` |

---

## 13. Git Workflow

### Branch Strategy

```
main          ← Production-ready; protected
develop       ← Integration branch (when team scales)
feat/*        ← New features
fix/*         ← Bug fixes
docs/*        ← Documentation only
chore/*       ← Tooling, deps, config
```

### Commit Message Format

```
<type>(<scope>): <subject>

[optional body]
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

**Examples:**

```
feat(dashboard): add products empty state shell
fix(i18n): correct RTL chevron direction in sidebar
docs: update WINMAX_MASTER_SPEC roadmap
chore(deps): upgrade next-intl to 4.x
```

### Pull Request Rules

1. PR title follows commit convention
2. Description includes **what** and **why**
3. Screenshots for UI changes (Arabic RTL + one LTR locale)
4. All quality gates pass before review
5. No secrets, `.env`, or credentials in commits
6. Translation keys added to **all** locales in the same PR

### Release Tags

```
v0.1.0   — Initial UI foundation
v0.2.0   — i18n architecture
v1.0.0   — First production release (post-backend)
```

---

## 14. Roadmap

### Phase 0 — Foundation ✅ (Current)

- [x] Next.js 15 App Router setup
- [x] Design system and UI components
- [x] Marketing pages (landing, pricing, features, contact)
- [x] Auth pages (login, register, forgot password) — UI only
- [x] Dashboard and admin shells with empty states
- [x] Multilingual architecture (ar, fr, en)
- [x] RTL-first layout and typography
- [x] WINMAX_MASTER_SPEC.md

### Phase 1 — Backend & Auth

- [ ] Database schema design (PostgreSQL / Supabase)
- [ ] Authentication (email, OAuth, session management)
- [ ] User roles (merchant, admin, staff)
- [ ] Store creation and ownership model
- [ ] Environment and secrets management

### Phase 2 — Merchant Dashboard

- [ ] Product management (CRUD, variants, images)
- [ ] Collection and category management
- [ ] Order management and status workflow
- [ ] Customer list and profiles
- [ ] Basic analytics dashboard
- [ ] Store settings (name, logo, domain)

### Phase 3 — Storefront

- [ ] Public storefront themes
- [ ] Product catalog and search
- [ ] Cart and checkout flow
- [ ] Algerian payment methods (CIB, Edahabia, COD)
- [ ] Order confirmation and notifications

### Phase 4 — Platform & Scale

- [ ] Admin panel (stores, users, billing, system)
- [ ] Multi-store support
- [ ] API for headless commerce
- [ ] Webhooks and integrations
- [ ] Performance monitoring and CDN
- [ ] Mobile app (optional)

### Phase 5 — Growth

- [ ] Marketing tools (discounts, email campaigns)
- [ ] SEO and sitemap generation
- [ ] Marketplace / app extensions
- [ ] Maghreb market expansion

---

## 15. Future Modules

### Commerce Core

| Module | Description |
|--------|-------------|
| **Products** | CRUD, variants, inventory, digital goods |
| **Collections** | Manual and automated product groupings |
| **Orders** | Lifecycle, fulfillment, refunds, invoices |
| **Customers** | Profiles, addresses, order history |
| **Cart** | Session and persistent cart |
| **Checkout** | Multi-step, guest checkout, address validation |

### Payments (Algeria-Specific)

| Module | Description |
|--------|-------------|
| **CIB / Edahabia** | Local card payment integration |
| **Cash on Delivery** | COD workflow and confirmation |
| **Bank transfer** | Manual payment verification |
| **Multi-currency** | DA primary; EUR/USD display optional |

### Merchant Tools

| Module | Description |
|--------|-------------|
| **Analytics** | Sales, traffic, conversion funnels |
| **Marketing** | Coupons, campaigns, abandoned cart |
| **Themes** | Storefront customization engine |
| **Domains** | Custom domain connection |
| **Shipping** | Wilaya-based rates, carriers |

### Platform

| Module | Description |
|--------|-------------|
| **Auth & RBAC** | Roles, permissions, team members |
| **Billing** | Subscription plans, invoicing |
| **Notifications** | Email, SMS, in-app |
| **Media library** | Asset upload and CDN |
| **Webhooks** | Event-driven integrations |
| **API** | REST/GraphQL for headless use |

### Localization Extensions

| Module | Description |
|--------|-------------|
| **Wilaya selector** | Algerian province address fields |
| **Hijri calendar** | Optional date display |
| **Local tax rules** | TVA and compliance hooks |
| **Tamazight** | Future locale consideration |

---

## Appendix A — Route Map

| Route | Page | Status |
|-------|------|--------|
| `/` | Landing (Arabic) | Live |
| `/fr`, `/en` | Localized landing | Live |
| `/pricing` | Pricing | Live |
| `/features` | Features | Live |
| `/contact` | Contact | Live |
| `/login` | Sign in | UI shell |
| `/register` | Sign up | UI shell |
| `/forgot-password` | Password reset | UI shell |
| `/dashboard` | Merchant dashboard | Prepared |
| `/admin` | Platform admin | Prepared |

---

## Appendix B — Translation Namespaces

| Namespace | Scope |
|-----------|-------|
| `common` | Brand name, a11y labels, shared UI strings |
| `metadata` | SEO titles and descriptions |
| `nav` | Header navigation |
| `footer` | Footer links and copy |
| `landing` | Home page sections |
| `pricing` | Plans and pricing page |
| `features` | Feature grid and capabilities |
| `contact` | Contact form and info |
| `auth` | Login, register, forgot password |
| `dashboard` | Merchant dashboard shell |
| `admin` | Admin panel shell |
| `notFound` | 404 page |

---

## Appendix C — Decision Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-07 | Arabic default, RTL-first | Primary Algerian market |
| 2026-07 | next-intl over custom i18n | App Router best practice, type safety |
| 2026-07 | localePrefix: as-needed | Clean URLs for default locale (`/` not `/ar`) |
| 2026-07 | UI-only phase first | Validate UX before backend complexity |
| 2026-07 | DA in pricing copy | Algerian market localization |
| 2026-07 | Cairo + Inter fonts | Arabic readability + Latin clarity |

---

*Last updated: July 2026*  
*Maintainer: WinMax Engineering*  
*This document supersedes all informal specs, chat decisions, and README fragments when conflicts arise.*
