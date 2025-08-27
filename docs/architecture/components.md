# Components

### UserManagementService

**Responsibility:** Core business logic for user CRUD operations, validation, and data transformation

**Key Interfaces:**
- `createUser(data: CreateUserRequest): Promise<User>`
- `getUserById(id: string): Promise<User | null>`
- `updateUser(id: string, data: UpdateUserRequest): Promise<User>`
- `deleteUser(id: string): Promise<void>`
- `listUsers(params: UserListParams): Promise<UserListResponse>`

**Dependencies:** UserRepository, ValidationService

**Technology Stack:** TypeScript, Zod for validation, shared types from packages/shared

### UserRepository

**Responsibility:** Data access layer abstracting Supabase database operations

**Key Interfaces:**
- `findById(id: string): Promise<User | null>`
- `findByEmail(email: string): Promise<User | null>`
- `create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User>`
- `update(id: string, data: Partial<User>): Promise<User>`
- `delete(id: string): Promise<void>`
- `findMany(params: QueryParams): Promise<{ users: User[], total: number }>`

**Dependencies:** Supabase client

**Technology Stack:** Supabase JavaScript client, TypeScript, PostgreSQL

### UserTableComponent

**Responsibility:** Frontend data table displaying users with sorting, pagination, and quick actions

**Key Interfaces:**
- Props: `users: User[], loading: boolean, onSort: (field: string) => void, onEdit: (user: User) => void, onDelete: (id: string) => void`
- Events: `userSelected`, `actionTriggered`

**Dependencies:** UserService (frontend), UI components from Headless UI

**Technology Stack:** React, TypeScript, Tailwind CSS, Headless UI

### UserFormComponent

**Responsibility:** Frontend form for creating and editing users with real-time validation

**Key Interfaces:**
- Props: `user?: User, onSubmit: (data: CreateUserRequest | UpdateUserRequest) => void, onCancel: () => void`
- State: form data, validation errors, loading state

**Dependencies:** ValidationService (frontend), UserService (frontend)

**Technology Stack:** React Hook Form, Zod validation, TypeScript, Tailwind CSS

### CSVService

**Responsibility:** Import/export functionality for user data in CSV format

**Key Interfaces:**
- `exportUsers(users: User[]): string`
- `parseCSV(file: File): Promise<CreateUserRequest[]>`
- `validateCSVData(data: any[]): ValidationResult[]`

**Dependencies:** UserManagementService

**Technology Stack:** PapaParse for CSV processing, TypeScript

### ValidationService

**Responsibility:** Centralized validation logic shared between frontend and backend

**Key Interfaces:**
- `validateUser(data: CreateUserRequest): ValidationResult`
- `validateEmail(email: string): boolean`
- `validatePhoneNumber(phone: string): boolean`

**Dependencies:** Shared validation schemas

**Technology Stack:** Zod for schema validation, TypeScript

### APIClient

**Responsibility:** Frontend service layer for communicating with backend APIs

**Key Interfaces:**
- `getUsers(params: UserListParams): Promise<UserListResponse>`
- `createUser(data: CreateUserRequest): Promise<User>`
- `updateUser(id: string, data: UpdateUserRequest): Promise<User>`
- `deleteUser(id: string): Promise<void>`
- `exportUsers(): Promise<Blob>`
- `importUsers(file: File): Promise<ImportResult>`

**Dependencies:** Fetch API, error handling utilities

**Technology Stack:** Native fetch, TypeScript, React Query for caching

### Component Diagrams

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        A[UserTableComponent] --> B[APIClient]
        C[UserFormComponent] --> B
        D[CSVImportComponent] --> B
        E[ValidationService Frontend] --> C
        F[UserStore Zustand] --> A
        F --> C
    end
    
    subgraph "API Layer (Vercel Functions)"
        B --> G[UserAPI Routes]
        G --> H[UserManagementService]
        H --> I[ValidationService Backend]
        H --> J[UserRepository]
        K[CSVService] --> H
        G --> K
    end
    
    subgraph "Data Layer"
        J --> L[Supabase Database]
        M[Supabase Storage] --> G
    end
    
    subgraph "Shared Packages"
        N[Types Package] --> A
        N --> H
        O[Validation Schemas] --> E
        O --> I
    end
    
    style A fill:#e1f5fe
    style C fill:#e1f5fe
    style H fill:#e8f5e8
    style J fill:#fff3e0
    style L fill:#fff3e0
```

---
*Document in progress - more sections to be added based on user input*
