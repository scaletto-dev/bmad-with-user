## Source Tree for the Application

### Purpose
High-level map of the monorepo to help navigate and place code consistently.

## Monorepo Layout
```
root/
  apps/
    web/                  # Next.js app (frontend + API routes)
  packages/
    shared/               # Shared types, schemas, repositories, utils
  docs/                   # Architecture, PRD, stories, etc.
```

## apps/web
```
apps/web/
  src/
    app/                  # App Router pages (UI routes)
      users/              # Users feature pages (list, detail, edit)
    pages/
      api/                # Next.js API routes (serverless endpoints)
        users/            # Users endpoints (index.ts, [id].ts)
    components/
      common/             # Reusable non-domain UI (e.g., ConfirmDialog)
      ui/                 # Primitive UI (Table, Pagination, Modal)
      user/               # User domain components (Table, Detail, Forms)
    services/             # Frontend service layer (api-client, user-service)
  tests/                  # Unit/integration tests for web app
  public/                 # Static assets
  ...config files         # eslint, vitest, tailwind/postcss, tsconfig
```

### apps/web Key Files
- `src/app/users/page.tsx`: users list page (client component)
- `src/app/users/[id]/page.tsx`: user detail page
- `src/app/users/[id]/edit/page.tsx`: user edit page
- `src/pages/api/users/index.ts`: GET list, POST create
- `src/pages/api/users/[id].ts`: GET by id, PUT update, DELETE remove
- `src/components/user/`: `UserTable`, `UserDetail`, `UserEditForm`, `UserForm`
- `src/services/api-client.ts`: fetch wrapper with error handling
- `src/services/user-service.ts`: typed service API used by components

## packages/shared
```
packages/shared/
  src/
    types/                # TS types (User, requests, repository types)
    schemas/              # Validation schemas (zod) and helpers
    repositories/         # Repository pattern for data access
    config/               # Shared config
    utils/                # Cross-cutting helpers
    index.ts              # Barrel exports
  sql/                    # SQL migration/verification scripts
  dist/                   # Build output (generated)
```

### packages/shared Key Files
- `src/types/user.types.ts`: `User`, `CreateUserRequest`, `UpdateUserRequest`
- `src/repositories/user-repository.ts`: CRUD via Supabase client
- `src/index.ts`: exports for `@/shared` path alias

## Testing Layout
```
apps/web/
  tests/                  # setup + utils
  src/components/.../*.test.tsx
  src/pages/api/users/*.test.ts
```
- Component tests use Testing Library.
- API route tests use `node-mocks-http` to exercise handlers per method.

## Path Aliases
- `@/shared` → `packages/shared/src`
- `@` → `apps/web/src`

## Placement Rules
- UI (React) belongs in `apps/web/src/components` (domain-specific in `user/`)
- Page routing/UI shells in `apps/web/src/app`
- API handlers in `apps/web/src/pages/api`
- Frontend network code in `apps/web/src/services`
- Cross-cutting types/schemas/repos in `packages/shared/src`

## Conventions
- Keep domain concerns grouped (users feature spans app pages, components/user, services, and API routes)
- Do not import database clients in `apps/web`; always go through repositories in `packages/shared`
- Reuse validation schemas from `@/shared/schemas` in both client and server when applicable
- Keep tests close to the code or under `tests/` when shared utilities

## Quick Tree (abridged)
```
apps/web/src
  app/
    users/
      page.tsx
      [id]/page.tsx
      [id]/edit/page.tsx
  pages/api/users/
    index.ts
    [id].ts
  components/
    common/ConfirmDialog.tsx
    ui/{Table,Pagination,Modal}.tsx
    user/{UserTable,UserDetail,UserEditForm,UserForm}.tsx
  services/{api-client,user-service}.ts

packages/shared/src
  types/
  schemas/
  repositories/
  utils/
  index.ts
```

