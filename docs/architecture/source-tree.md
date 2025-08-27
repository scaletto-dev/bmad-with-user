# Source Tree Structure

This document defines the complete source tree structure for the User Management Web Application monorepo.

## Root Directory Structure

```
user-management-app/
├── .github/                    # GitHub workflows and templates
│   ├── workflows/
│   │   ├── ci.yml             # Continuous integration
│   │   ├── deploy.yml         # Deployment workflow
│   │   └── pr-checks.yml      # Pull request checks
│   └── ISSUE_TEMPLATE/        # Issue templates
├── .vscode/                   # VS Code workspace settings
│   ├── settings.json          # Editor settings
│   ├── extensions.json        # Recommended extensions
│   └── launch.json           # Debug configurations
├── apps/                      # Application packages
│   ├── web/                   # Frontend Next.js application
│   └── api/                   # Backend API (if separate from web)
├── packages/                  # Shared packages
│   ├── shared/                # Shared types and utilities
│   ├── ui/                    # Shared UI components
│   └── config/                # Shared configuration
├── docs/                      # Documentation
│   ├── architecture/          # Architecture documents (sharded)
│   ├── prd/                   # PRD documents (sharded)
│   ├── brief.md              # Project brief
│   └── brainstorming-session-results.md
├── .bmad-core/               # BMAD framework configuration
├── .env.example              # Environment variables template
├── .gitignore               # Git ignore rules
├── package.json             # Root package.json with workspaces
├── tsconfig.json            # Root TypeScript configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── next.config.js           # Next.js configuration
└── README.md                # Project documentation
```

## Frontend Application Structure (`apps/web/`)

```
apps/web/
├── public/                    # Static assets
│   ├── favicon.ico
│   ├── images/
│   └── icons/
├── src/                      # Source code
│   ├── components/           # React components
│   │   ├── ui/              # Base UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── Table.tsx
│   │   │   └── index.ts     # Barrel exports
│   │   ├── layout/          # Layout components
│   │   │   ├── Header.tsx
│   │   │   ├── Navigation.tsx
│   │   │   └── Layout.tsx
│   │   ├── user/            # User-specific components
│   │   │   ├── UserTable.tsx
│   │   │   ├── UserForm.tsx
│   │   │   ├── UserDetail.tsx
│   │   │   ├── UserFilters.tsx
│   │   │   └── index.ts
│   │   └── common/          # Common components
│   │       ├── LoadingSpinner.tsx
│   │       ├── ErrorBoundary.tsx
│   │       ├── ConfirmDialog.tsx
│   │       └── index.ts
│   ├── pages/               # Next.js pages
│   │   ├── api/             # API routes (Vercel Functions)
│   │   │   ├── users/
│   │   │   │   ├── index.ts        # GET /api/users, POST /api/users
│   │   │   │   ├── [id].ts         # GET/PUT/DELETE /api/users/:id
│   │   │   │   ├── export.ts       # GET /api/users/export
│   │   │   │   └── import.ts       # POST /api/users/import
│   │   │   └── health.ts           # Health check endpoint
│   │   ├── users/           # User management pages
│   │   │   ├── index.tsx           # User list page
│   │   │   ├── [id].tsx            # User detail page
│   │   │   ├── new.tsx             # Create user page
│   │   │   └── [id]/edit.tsx       # Edit user page
│   │   ├── _app.tsx         # Next.js app component
│   │   ├── _document.tsx    # Next.js document component
│   │   ├── index.tsx        # Home page (redirects to users)
│   │   └── 404.tsx          # 404 error page
│   ├── hooks/               # Custom React hooks
│   │   ├── useUsers.ts      # User data management
│   │   ├── useDebounce.ts   # Debounced input handling
│   │   ├── usePagination.ts # Pagination logic
│   │   ├── useLocalStorage.ts # Local storage persistence
│   │   └── index.ts
│   ├── services/            # API client services
│   │   ├── api-client.ts    # Base API client configuration
│   │   ├── user-service.ts  # User CRUD operations
│   │   ├── csv-service.ts   # CSV import/export
│   │   ├── validation-service.ts # Frontend validation
│   │   └── index.ts
│   ├── stores/              # State management (Zustand)
│   │   ├── user-store.ts    # User data store
│   │   ├── ui-store.ts      # UI state (modals, notifications)
│   │   └── index.ts
│   ├── utils/               # Utility functions
│   │   ├── format.ts        # Data formatting utilities
│   │   ├── validation.ts    # Validation helpers
│   │   ├── constants.ts     # Application constants
│   │   ├── helpers.ts       # General helper functions
│   │   └── index.ts
│   ├── styles/              # Global styles
│   │   ├── globals.css      # Global CSS with Tailwind imports
│   │   ├── components.css   # Component-specific styles
│   │   └── variables.css    # CSS custom properties
│   └── types/               # Frontend-specific types
│       ├── api.types.ts     # API response types
│       ├── ui.types.ts      # UI component types
│       └── index.ts
├── tests/                   # Frontend tests
│   ├── components/          # Component tests
│   ├── pages/              # Page tests
│   ├── hooks/              # Hook tests
│   ├── services/           # Service tests
│   ├── utils/              # Utility tests
│   ├── __mocks__/          # Test mocks
│   ├── setup.ts            # Test setup configuration
│   └── test-utils.tsx      # Testing utilities
├── .env.local              # Local environment variables
├── .env.example           # Environment template
├── next.config.js         # Next.js configuration
├── tailwind.config.js     # Tailwind configuration
├── tsconfig.json          # TypeScript configuration
├── jest.config.js         # Jest test configuration
├── playwright.config.ts   # Playwright E2E configuration
└── package.json           # Package dependencies
```

## Backend API Structure (`apps/api/` - if separate)

```
apps/api/
├── src/
│   ├── controllers/         # API route controllers
│   │   ├── user-controller.ts
│   │   ├── csv-controller.ts
│   │   └── health-controller.ts
│   ├── services/           # Business logic services
│   │   ├── user-service.ts
│   │   ├── csv-service.ts
│   │   └── validation-service.ts
│   ├── repositories/       # Data access layer
│   │   ├── user-repository.ts
│   │   └── base-repository.ts
│   ├── middleware/         # Express middleware
│   │   ├── error-handler.ts
│   │   ├── validation.ts
│   │   ├── cors.ts
│   │   └── logging.ts
│   ├── config/             # Configuration
│   │   ├── database.ts
│   │   ├── environment.ts
│   │   └── supabase.ts
│   ├── utils/              # Backend utilities
│   │   ├── logger.ts
│   │   ├── response.ts
│   │   └── helpers.ts
│   └── app.ts              # Express app setup
├── tests/                  # Backend tests
│   ├── integration/        # API integration tests
│   ├── unit/              # Unit tests
│   └── fixtures/          # Test data fixtures
├── .env.example           # Environment template
├── tsconfig.json          # TypeScript configuration
├── jest.config.js         # Jest configuration
└── package.json           # Package dependencies
```

## Shared Packages Structure

### `packages/shared/`

```
packages/shared/
├── src/
│   ├── types/              # Shared TypeScript types
│   │   ├── user.types.ts   # User-related types
│   │   ├── api.types.ts    # API request/response types
│   │   ├── common.types.ts # Common utility types
│   │   └── index.ts        # Barrel exports
│   ├── schemas/            # Validation schemas
│   │   ├── user.schema.ts  # User validation with Zod
│   │   ├── api.schema.ts   # API validation schemas
│   │   └── index.ts
│   ├── constants/          # Shared constants
│   │   ├── user.constants.ts
│   │   ├── api.constants.ts
│   │   └── index.ts
│   ├── utils/              # Shared utilities
│   │   ├── validation.ts   # Validation helpers
│   │   ├── format.ts       # Formatting utilities
│   │   ├── date.ts         # Date utilities
│   │   └── index.ts
│   └── config/             # Shared configuration
│       ├── environment.ts  # Environment handling
│       └── index.ts
├── tsconfig.json          # TypeScript configuration
└── package.json           # Package dependencies
```

### `packages/ui/` (if using shared components)

```
packages/ui/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Button/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.test.tsx
│   │   │   ├── Button.stories.tsx
│   │   │   └── index.ts
│   │   ├── Input/
│   │   ├── Modal/
│   │   ├── Table/
│   │   └── index.ts
│   ├── hooks/              # Shared UI hooks
│   ├── utils/              # UI utilities
│   └── styles/             # Shared styles
├── .storybook/            # Storybook configuration
├── tsconfig.json
└── package.json
```

### `packages/config/`

```
packages/config/
├── eslint/
│   ├── base.js            # Base ESLint config
│   ├── react.js           # React-specific rules
│   └── node.js            # Node.js-specific rules
├── typescript/
│   ├── base.json          # Base TypeScript config
│   ├── react.json         # React TypeScript config
│   └── node.json          # Node TypeScript config
├── jest/
│   ├── base.js            # Base Jest config
│   ├── react.js           # React Jest config
│   └── node.js            # Node Jest config
├── tailwind/
│   └── base.js            # Base Tailwind config
└── package.json
```

## Key Directory Conventions

### Component Organization
- Group related components in feature directories (`user/`, `layout/`)
- Include index.ts files for clean imports
- Co-locate tests with components

### API Structure
- RESTful route organization (`/api/users/[id].ts`)
- Separate controllers, services, and repositories
- Middleware for cross-cutting concerns

### Testing Structure
- Mirror source directory structure in tests
- Separate unit, integration, and E2E tests
- Include test utilities and mocks

### Import Path Aliases
```typescript
// tsconfig.json path mapping
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/services/*": ["./src/services/*"],
      "@/hooks/*": ["./src/hooks/*"],
      "@/utils/*": ["./src/utils/*"],
      "@/types/*": ["./src/types/*"],
      "@/shared/*": ["../shared/src/*"]
    }
  }
}
```

This structure supports the 3-5 day development timeline while providing clear organization for future maintenance and scaling.
