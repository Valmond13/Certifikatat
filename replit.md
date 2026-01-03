# CertManager

## Overview

CertManager is a certificate management application for tracking and organizing student certificate candidates across different grade levels and point categories. The system allows importing student data, categorizing them by primary (grades 1-5) and secondary (grades 6+) levels with point thresholds (50, 100, 200, 300), and tracking certificate distribution status.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Animations**: Framer Motion for smooth transitions
- **Build Tool**: Vite with React plugin

The frontend follows a component-based architecture with:
- Pages in `client/src/pages/` for main views (Dashboard, Import, Category)
- Reusable components in `client/src/components/`
- Custom hooks in `client/src/hooks/` for data fetching and state logic
- Path aliases configured: `@/` for client/src, `@shared/` for shared code

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts`
- **Validation**: Zod schemas for request/response validation
- **Development**: Vite dev server with HMR integration

The backend uses a storage abstraction pattern:
- `server/storage.ts` defines the `IStorage` interface and `DatabaseStorage` implementation
- Routes in `server/routes.ts` handle HTTP requests and delegate to storage
- Shared schema and route definitions in `shared/` directory enable type safety across client/server

### Data Model
Students are categorized by:
- **Grade level**: Primary (≤5) or Secondary (>5)
- **Points threshold**: 50, 100, 200, 300
- **Category code**: Format "P-50", "S-100", etc.
- **Certificate status**: `isGiven` boolean flag

### Build System
- Development: `tsx` for TypeScript execution with Vite for frontend
- Production: esbuild bundles server code, Vite builds client to `dist/public`
- Database migrations: Drizzle Kit with `db:push` command

## External Dependencies

### Database
- **PostgreSQL**: Primary database via `DATABASE_URL` environment variable
- **Drizzle ORM**: Database queries and schema management
- **connect-pg-simple**: PostgreSQL session store (available but sessions not currently implemented)

### Frontend Libraries
- **Radix UI**: Accessible component primitives (dialog, tabs, tooltip, etc.)
- **TanStack React Query**: Data fetching and caching
- **Framer Motion**: Animation library
- **Lucide React**: Icon library
- **date-fns**: Date formatting utilities

### Development Tools
- **Vite**: Frontend build tool with HMR
- **Drizzle Kit**: Database migration tooling
- **esbuild**: Server bundling for production