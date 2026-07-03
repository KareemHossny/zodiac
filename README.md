# Zodiac — Premium Men's Wear E-Commerce

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/Supabase-2.89-3ECF8E?style=for-the-badge&logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/pnpm-11.8-F69220?style=for-the-badge&logo=pnpm" alt="pnpm 11.8" />
  <img src="https://img.shields.io/badge/Framer_Motion-12-0055FF?style=for-the-badge&logo=framer" alt="Framer Motion 12" />
  <img src="https://img.shields.io/badge/TanStack_Query-5-FF4154?style=for-the-badge&logo=reactquery" alt="TanStack Query" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License MIT" />
</p>

A full-featured e-commerce platform for a luxury Egyptian men's fashion brand. Built with Next.js, Supabase, and Tailwind CSS.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5.9 |
| UI | React 19, Tailwind CSS 4 |
| Animation | Framer Motion 12 |
| Forms | React Hook Form + Zod |
| State | TanStack React Query 5 |
| Backend | Supabase (PostgreSQL, Auth, Storage) |
| Auth | Supabase Auth (email/password, RLS) |
| Icons | Lucide React |
| Package Manager | pnpm 11.8 |

## Features

### Storefront
- Browse products by category (Shirts, Sweatshirts, Jeans, Sweatpants)
- Filter by size, price range, and sort by newest/price/stock
- Product detail pages with image gallery, size selection, quantity picker
- Full-screen search overlay with live results and highlighted matches
- Persistent cart (localStorage per device)
- Two-step checkout with Egyptian governorate shipping selection
- Cash on delivery payment

### Admin Dashboard (`/admin`)
- Login-protected dashboard
- Overview with products count, pending orders, total revenue
- Full CRUD for products (images, sizes, stock, categories, collections)
- Order management with status workflow (pending → processing → shipped → delivered → cancelled)
- Shipping rate editor per governorate
- Customer list

## Getting Started

### Prerequisites

- **Node.js** 20+
- **pnpm** 11.8+ (`npm install -g pnpm@11.8.0`)
- **Supabase** project (free tier works)

### Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Installation

```bash
pnpm install
pnpm dev
```

The app will be available at `http://localhost:3000`.

### Database Setup

Run the Supabase migrations in order under `supabase/migrations/`:

1. `001_initial_schema.sql` — Creates all tables, enums, RLS policies, and functions
2. `002_seed_catalog_and_orders.sql` — Seeds Egyptian shipping governorates

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed setup and deployment instructions.

## Project Structure

```
apps/web/                # Next.js application
├── app/                 # App Router pages
│   ├── (store)/         # Public storefront
│   └── admin/           # Admin dashboard
├── components/          # Shared UI components
├── context/             # React context providers
├── features/            # Feature-specific hooks
├── lib/                 # Utilities (Supabase, validation, query)
├── route-components/    # Page-level components
└── public/              # Static assets

supabase/
└── migrations/          # Database migrations
```

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript type checking |

## Deployment

Designed for **Vercel** deployment. See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step instructions covering Supabase project setup, migration execution, environment variable configuration, and admin user creation.

## License

MIT
