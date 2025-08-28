# Shared Validation Schemas

Centralized Zod schemas for user validation shared by frontend and backend.

## Schemas

- Create: `CreateUserRequestSchema`
- Update: `UpdateUserRequestSchema`
- Query: `UserQueryParamsSchema` (re-exported as `ApiUserQueryParamsSchema` for API usage)

All schemas enforce:
- Required: firstName, lastName, email
- Email: normalized to lowercase, RFC-friendly validation
- Phone: international format with optional leading + or 0
- Date of Birth: `YYYY-MM-DD` string, valid date, reasonable range (0–150 years, not future)
- Length limits: names ≤ 100, role ≤ 50, address ≤ 255, city/country ≤ 100, notes ≤ 1000

## Usage

### Backend (Next.js API routes)

```ts
import { validateRequestBody, ApiUserQueryParamsSchema, CreateUserRequestSchema } from '@/shared';

// Query params
const query = validateQueryParams(ApiUserQueryParamsSchema, normalizedQuery);

// Body
const data = validateRequestBody(CreateUserRequestSchema, req.body);
```

### Frontend (React Hook Form + Zod)

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateUserRequestSchema, CreateUserRequest } from '@/shared';

const { register, handleSubmit, formState: { errors } } = useForm<CreateUserRequest>({
  resolver: zodResolver(CreateUserRequestSchema),
});
```

## Error Handling

Use Zod errors to display field-level messages on the client, and `createErrorResponse` on the server for a consistent envelope. Messages are user-friendly and actionable.

## Normalization

- Strings are trimmed where appropriate
- Email is lowercased
- Empty date inputs are coerced to `undefined` on FE; schema accepts only `YYYY-MM-DD` strings


