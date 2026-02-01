# Radha Swami Jewelry - E-Commerce Platform

## Overview

A premium jewelry e-commerce web application inspired by luxury brands like GIVA and Tanishq. The platform features a modern, elegant, mobile-responsive UI with a focus on high-quality product showcasing, shopping cart functionality, user authentication, and Stripe payment integration.

The application follows a full-stack architecture with a React frontend, Express backend, and PostgreSQL database, all deployed on Replit.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **Styling**: Tailwind CSS with custom luxury theme (gold accents, serif/sans-serif typography using Playfair Display and Lato fonts)
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **State Management**: 
  - Zustand for cart state (persisted to localStorage)
  - TanStack React Query for server state management
- **Animations**: Framer Motion for page transitions and hover effects
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Design**: RESTful API with typed routes defined in `shared/routes.ts`
- **Authentication**: Replit Auth integration using OpenID Connect with Passport.js
- **Session Management**: express-session with PostgreSQL session store (connect-pg-simple)

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Key Tables**:
  - `users` - User accounts (Replit Auth integration)
  - `sessions` - Session storage for authentication
  - `products` - Jewelry catalog with images, pricing, categories
  - `reviews` - Product reviews
  - `orders` / `order_items` - Order tracking
  - `wishlist_items` - User wishlists

### Authentication Flow
- Uses Replit's OpenID Connect (OIDC) authentication
- Session-based auth with PostgreSQL session store
- Protected routes use `isAuthenticated` middleware
- User data synced via `upsertUser` on login

### Build System
- Development: `tsx` for TypeScript execution with Vite dev server
- Production: Custom build script (`script/build.ts`) using esbuild for server bundling and Vite for client
- Output: Server bundle to `dist/index.cjs`, client assets to `dist/public`

### Project Structure
```
├── client/src/          # React frontend
│   ├── components/      # UI components (shadcn/ui + custom)
│   ├── hooks/           # Custom React hooks
│   ├── pages/           # Route pages
│   └── lib/             # Utilities and query client
├── server/              # Express backend
│   ├── routes.ts        # API route handlers
│   ├── storage.ts       # Database operations
│   └── replit_integrations/auth/  # Auth setup
├── shared/              # Shared types and schemas
│   ├── schema.ts        # Drizzle database schema
│   ├── routes.ts        # API route definitions with Zod
│   └── models/          # Shared model types
└── migrations/          # Drizzle database migrations
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database accessed via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations via `npm run db:push`

### Authentication
- **Replit Auth**: OIDC-based authentication
- Required environment variables:
  - `ISSUER_URL` (defaults to `https://replit.com/oidc`)
  - `REPL_ID` (auto-provided by Replit)
  - `SESSION_SECRET` (for session encryption)

### Payment Processing
- **Stripe**: Payment integration for checkout
- Creates checkout sessions and handles webhooks
- Requires Stripe API keys in environment

### Frontend Libraries
- **TanStack React Query**: Server state and caching
- **Framer Motion**: Animations
- **Radix UI**: Accessible component primitives
- **Zustand**: Lightweight state management
- **Embla Carousel**: Product image carousels

### Development Tools
- **Vite**: Frontend dev server and bundler
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution in development
- Replit-specific plugins for dev experience (`@replit/vite-plugin-*`)