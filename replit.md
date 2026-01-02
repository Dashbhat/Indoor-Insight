# replit.md

## Overview

This is an Air Quality Monitoring Dashboard application designed for digital signage displays. It shows real-time environmental metrics including AQI (Air Quality Index), temperature, humidity, PM2.5, PM10, CO2, and TVOC readings from multiple indoor/outdoor locations. The application features a visually appealing dark theme with glassmorphism effects, animated transitions, and auto-scrolling between location views.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, local React state for UI
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **UI Components**: shadcn/ui component library (Radix UI primitives)
- **Animations**: Framer Motion for smooth transitions and entrance effects
- **Build Tool**: Vite with React plugin

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (compiled with tsx for development, esbuild for production)
- **API Structure**: RESTful endpoints defined in `shared/routes.ts` with Zod validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect

### Data Flow
1. Frontend fetches readings via React Query with 30-second polling
2. Express routes handle API requests (`/api/readings/latest`, `/api/readings`)
3. Storage layer (`server/storage.ts`) abstracts database operations
4. Drizzle ORM executes queries against PostgreSQL

### Key Design Patterns
- **Shared Schema**: Database schema and API types defined in `shared/` directory, accessible to both client and server
- **Type-safe API**: Zod schemas validate both input and output, with types inferred from schemas
- **Component-based UI**: Reusable components like `AQIIndicator` and `MetricCard` for consistent styling

### Project Structure
```
client/          # React frontend
  src/
    components/  # Reusable UI components
    hooks/       # Custom React hooks
    pages/       # Route components
    lib/         # Utilities
server/          # Express backend
  routes.ts      # API endpoint definitions
  storage.ts     # Database access layer
  db.ts          # Database connection
shared/          # Shared between client/server
  schema.ts      # Drizzle schema definitions
  routes.ts      # API route contracts with Zod
```

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connected via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database queries with automatic migrations via `drizzle-kit push`
- **pg**: Node.js PostgreSQL client driver

### Key Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **framer-motion**: Animation library for UI transitions
- **Radix UI**: Accessible component primitives (via shadcn/ui)
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Frontend build and dev server with HMR
- **tsx**: TypeScript execution for development
- **esbuild**: Production bundling for server code
- **Replit plugins**: Runtime error overlay, cartographer, dev banner (development only)