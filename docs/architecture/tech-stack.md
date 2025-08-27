# Tech Stack

This is the **DEFINITIVE technology selection** for the entire project. This table serves as the single source of truth - all development must use these exact versions and technologies.

### Technology Stack Table

| Category | Technology | Version | Purpose | Rationale |
|----------|------------|---------|---------|-----------|
| Frontend Language | TypeScript | 5.3+ | Type-safe JavaScript development | Essential for 15-field user model validation and maintainability |
| Frontend Framework | Next.js | 14.0+ | React framework with SSR/SSG | Vercel optimization, built-in API routes, excellent DX |
| UI Component Library | Tailwind CSS + Headless UI | 3.3+ / 1.7+ | Utility-first styling + accessible components | Rapid UI development, matches Project Brief preferences |
| State Management | Zustand | 4.4+ | Lightweight state management | Simple, TypeScript-first, perfect for admin interface |
| Backend Language | TypeScript | 5.3+ | Server-side type safety | Shared types between frontend/backend |
| Backend Framework | Vercel Functions | Latest | Serverless API endpoints | Zero-config deployment, automatic scaling |
| API Style | REST API | - | RESTful HTTP endpoints | Simple, well-understood, matches CRUD requirements |
| Database | Supabase PostgreSQL | Latest | Managed PostgreSQL with real-time | Project Brief requirement, built-in features |
| Cache | Supabase Edge Cache | Latest | Database query caching | Built-in performance optimization |
| File Storage | Supabase Storage | Latest | Avatar/file uploads | Integrated with database, S3-compatible |
| Authentication | None (Local Only) | - | No auth for local deployment | Project Brief requirement for local admin use |
| Frontend Testing | Vitest + React Testing Library | 1.0+ / 13.4+ | Fast unit/component testing | Modern, fast, excellent TypeScript support |
| Backend Testing | Vitest | 1.0+ | API endpoint testing | Consistent testing across stack |
| E2E Testing | Playwright | 1.40+ | End-to-end user flows | Reliable, fast, excellent debugging |
| Build Tool | Next.js Build | 14.0+ | Frontend build system | Integrated with framework |
| Bundler | Turbopack | Latest | Fast development bundling | Next.js integrated, ultra-fast HMR |
| IaC Tool | None | - | Manual deployment | Simple Vercel + Supabase setup |
| CI/CD | Vercel CI/CD | Latest | Automated deployment | Integrated platform solution |
| Monitoring | Vercel Analytics | Latest | Performance monitoring | Built-in, zero-config |
| Logging | Vercel Logs | Latest | Application logging | Integrated platform solution |
| CSS Framework | Tailwind CSS | 3.3+ | Utility-first styling | Project Brief preference, rapid development |
