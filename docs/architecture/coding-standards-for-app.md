## Coding Standards for the Application

### Purpose
This document defines consistent coding rules for this project, derived from the architecture and shared packages. These standards apply to all code in `apps/web` and `packages/shared` unless explicitly noted.

## Languages, Frameworks, and Versions
- **TypeScript**: Strict mode enabled; no implicit anys; prefer explicit types for public APIs
- **React + Next.js (App Router + Pages API)**: Function components with hooks; client/server boundaries respected
- **Tailwind CSS**: Utility-first styling for all UI; avoid custom CSS files
- **Testing**: Vitest + Testing Library for frontend; Vitest + node-mocks-http for API routes

## General Principles
- **Readability over micro-optimizations**; embrace clarity, reduce nesting with early returns
- **DRY**: Extract reusable logic into helpers or shared modules
- **Immutability first** for React state and service responses
- **No magic values**: use constants/enums from `@/shared` where possible
- **Strict linting**: zero new lint errors; fix root causes instead of suppressing

## Naming Conventions
- **Files/Dirs**: kebab-case for filenames, PascalCase for React components (file may remain kebab when colocated)
- **Components**: PascalCase, default export for primary component in a file
- **Types/Interfaces**: PascalCase (`User`, `CreateUserRequest`)
- **Variables/Functions**: camelCase, descriptive names (avoid abbreviations)
- **Event handlers**: prefix with `handle` (e.g., `handleSubmit`, `handleDelete`)
- **Boolean flags**: prefix with `is/has/should`

## TypeScript Rules
- Enable `strict` compiler options; prefer interfaces for shapes and types for unions
- Avoid `any`; when narrowing unknown, use type guards or schema parsing
- Export types for module public APIs; keep implementation details internal
- Prefer `const` over `let` when possible
- Avoid non-null assertions; use safe optional chaining and guards

## React and Next.js
- **Function components** only; no class components
- **Hooks**: follow the Rules of Hooks; keep dependency arrays correct
- **State**: minimal and colocated; derive computed values via memoization when needed
- **Props**: define explicit props interfaces; keep components pure and presentational when possible
- **Accessibility**: interactive elements must be focusable and keyboard-operable; provide `aria-*` where appropriate
- **Routing**: use `next/navigation` hooks in client components; keep navigation side effects inside `useEffect` where needed
- **Error boundaries**: handle API and rendering errors gracefully with user-friendly messages

## Styling (Tailwind CSS)
- Use Tailwind utility classes exclusively for styling
- Compose classes with template strings; avoid conditional ternaries when `class:`-style mappings or clear conditionals improve readability
- Keep class lists readable and consistent (grouping: layout, spacing, typography, color, effects, states)
- Do not introduce CSS files or CSS-in-JS libraries

## API Layer (Pages API routes)
- Each route validates: method, params, body, and content type when applicable
- **Method routing**: explicit switch-case with `Allow` header set correctly
- **Validation**: use shared zod schemas via `@/shared` helpers (`validateRequestBody`, `validateQueryParams`)
- **Error responses**: standardize with `createErrorResponse` and `HTTP_STATUS`; include `requestId` when available
- **Success responses**: use `createSuccessResponse`; return minimal necessary fields
- **UUIDs**: validate IDs against canonical regex before repository calls
- **DELETE semantics**: return 204 No Content on success when appropriate; include `Allow` header for unsupported methods

## Repository and Data Access
- Use the repository pattern via `packages/shared/src/repositories`
- Never import database clients directly in app code; use `getUserRepository()` factory
- Repository methods return a discriminated `RepositoryResponse` with `data` or `error`
- Always check and branch on repository `error` before using `data`

## Services (Frontend)
- Keep all network calls in `apps/web/src/services` using the `apiClient`
- Service methods should translate low-level errors into user-friendly messages (using `ApiError.userMessage`)
- Avoid leaking transport details to components; return typed entities and results

## Error Handling
- Do not swallow errors; surface actionable messages
- Map HTTP errors to clear guidance (400 validation, 404 not found, 409 conflict, 5xx server)
- Timeouts and network errors must show retry-friendly UX

## Validation
- Use shared zod schemas from `@/shared/schemas` for inputs
- Validate on both client (for UX) and server (for security)
- Keep server as the single source of truth; client validation is advisory

## Accessibility (A11y)
- All clickable elements use `<button>` unless a semantic link is required
- Provide keyboard interactions: `Enter` and `Space` for buttons, `Escape` for dialog dismiss
- Maintain focus management for modals/dialogs; focus the primary action on open
- Provide `aria-label`, `aria-labelledby`, or `aria-describedby` where needed

## Testing
- **Component tests**: RTL for rendering, a11y roles, and user flows
- **API tests**: node-mocks-http to test route handlers by method and payload
- **Utilities**: pure functions should have unit tests for edge cases
- Keep tests deterministic and fast; avoid real network/database calls

## File Organization
- `apps/web/src/components/{common|ui|user}` for UI components
- `apps/web/src/services` for API-facing services only
- `apps/web/src/pages/api` for API routes; no UI imports
- `packages/shared` for cross-cutting types, schemas, repositories, utilities

## Commit Hygiene
- Small, focused commits with imperative messages:
  - feat: add user delete API (DELETE /users/{id})
  - fix: validate UUID for GET /users/{id}
  - refactor: extract table pagination logic

## Performance and DX
- Prefer early returns to reduce nesting and improve readability
- Defer heavy computations; memoize expensive derived values in components
- Keep logging minimal in production paths; meaningful in error branches

## Security and Privacy
- Do not log sensitive data (emails may be logged for audit, but not secrets)
- Validate all external inputs on the server
- Follow least-privilege principle in repository operations

## Documentation
- Public functions, complex components, and API handlers require concise JSDoc explaining intent
- Keep README and this document updated when introducing new conventions

## Acceptance Checklist (per change)
- Types are explicit for public APIs; no `any`
- Lint passes with zero errors
- Unit/integration tests updated and green
- A11y considered for all interactive UI
- API routes validate input and return standardized responses

