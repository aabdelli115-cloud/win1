# WinMax

A production-ready SaaS foundation for modern ecommerce in the Algerian market — built with Next.js 15, React, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, and **next-intl**.

## Internationalization

WinMax is **multilingual from day one**:

| Locale | Language | Direction | URL prefix |
|--------|----------|-----------|------------|
| `ar` (default) | Arabic | RTL | `/` |
| `fr` | French | LTR | `/fr` |
| `en` | English | LTR | `/en` |

### Translation files

```
messages/
├── ar/          # Arabic (default)
├── fr/          # French
└── en/          # English
    ├── common.json
    ├── metadata.json
    ├── nav.json
    ├── footer.json
    ├── landing.json
    ├── pricing.json
    ├── features.json
    ├── contact.json
    ├── auth.json
    ├── dashboard.json
    ├── admin.json
    └── notFound.json
```

### i18n architecture

```
shared/i18n/
├── config.ts       # Locales, directions, namespaces
├── routing.ts      # next-intl routing config
├── request.ts      # Server-side message loading
├── navigation.ts   # Locale-aware Link, useRouter, usePathname
└── types.ts        # Type-safe translation keys
```

### Usage in components

```tsx
// Server Component
import { getTranslations } from "next-intl/server";
const t = await getTranslations("landing");

// Client Component
import { useTranslations } from "next-intl";
const t = useTranslations("nav");

// Locale-aware navigation
import { Link } from "@/shared/i18n/navigation";
<Link href="/pricing">{t("pricing")}</Link>
```

Language switching preserves the current route — no component rebuild required.

## Getting Started

```bash
npm install
npm run dev
```

- Arabic (default): [http://localhost:3000](http://localhost:3000)
- French: [http://localhost:3000/fr](http://localhost:3000/fr)
- English: [http://localhost:3000/en](http://localhost:3000/en)

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **i18n:** next-intl
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Components:** shadcn/ui
- **Animation:** Framer Motion
- **Fonts:** Inter + Cairo (Arabic)

## Project Structure

```
app/
└── [locale]/           # All routes are locale-scoped
    ├── page.tsx        # Landing
    ├── pricing/
    ├── features/
    ├── contact/
    ├── (auth)/
    ├── (dashboard)/
    └── (admin)/

components/
├── ui/                 # Design system
├── layout/             # Navbar, Footer, Sidebar, LanguageSwitcher
├── marketing/
└── auth/

messages/               # Translation files per locale
shared/i18n/            # i18n configuration
```

## Scripts

```bash
npm run dev        # Start dev server
npm run build      # Production build
npm run lint       # ESLint
npm run typecheck  # TypeScript check
```

## Adding a new language

1. Create `messages/{locale}/` with all namespace JSON files
2. Add the locale to `shared/i18n/config.ts`
3. Update `middleware.ts` matcher if needed

## Adding new translatable content

1. Add keys to all locale files under the appropriate namespace
2. Register new namespace in `messageNamespaces` (`shared/i18n/config.ts`)
3. Extend types in `shared/i18n/types.ts`
