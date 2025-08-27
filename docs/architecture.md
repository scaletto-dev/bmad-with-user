# User Management Web Application Fullstack Architecture Document

## Introduction

This document outlines the complete fullstack architecture for User Management Web Application, including backend systems, frontend implementation, and their integration. It serves as the single source of truth for AI-driven development, ensuring consistency across the entire technology stack.

This unified approach combines what would traditionally be separate backend and frontend architecture documents, streamlining the development process for modern fullstack applications where these concerns are increasingly intertwined.

### Starter Template or Existing Project

**Decision:** Greenfield project - no existing starter template or codebase constraints.

**Rationale:** Based on Project Brief requirements for a simple, local-deployment user management system, a custom implementation will provide the most direct path to meeting the specific 15-field user table requirements and 3-5 day timeline.

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|---------|
| 2024-01-10 | 1.0 | Initial architecture document creation | Winston (Architect) |

## High Level Architecture

### Technical Summary

This User Management Web Application follows a **modern Jamstack architecture** with serverless backend services, optimized for local development and administrative use. The system combines a **React-based frontend** with **NodeJS serverless functions** and **Supabase managed database**, providing a streamlined full-stack solution.

The **frontend-backend integration** occurs through RESTful APIs with real-time validation, while **Supabase handles database operations** and provides built-in features like auto-generated APIs and real-time subscriptions. The **local deployment approach** eliminates authentication complexity while maintaining robust data validation across all 15 user fields.

**Infrastructure leverages Vercel + Supabase** for rapid development with minimal configuration, enabling the 3-5 day implementation timeline while providing scalability for future enhancements.

### Platform and Infrastructure Choice

**Platform:** Vercel  
**Key Services:** Vercel Functions (serverless), Supabase (database + auth + storage), Vercel CDN  
**Deployment Host and Regions:** Vercel edge network (global), Supabase US-East-1 (configurable)

### Repository Structure

**Structure:** Monorepo with shared types  
**Monorepo Tool:** npm workspaces (simple, built-in)  
**Package Organization:** Apps (web, api) + Packages (shared types, utilities)

### High Level Architecture Diagram

```mermaid
graph TD
    A[Admin User] --> B[Vercel Frontend<br/>React + TypeScript]
    B --> C[Vercel Edge Network<br/>CDN + Static Assets]
    B --> D[Vercel Serverless Functions<br/>NodeJS API Layer]
    D --> E[Supabase Database<br/>PostgreSQL + Real-time]
    D --> F[Supabase Storage<br/>File Upload/Avatar]
    
    G[CSV Import/Export] --> B
    H[Real-time Validation] --> D
    I[Search & Filter] --> E
    
    subgraph "Local Development"
        J[localhost:3000<br/>Frontend]
        K[localhost:3001<br/>API Functions]
        L[Supabase Local<br/>Database]
        J --> K
        K --> L
    end
    
    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style D fill:#e8f5e8
    style E fill:#fff3e0
```

### Architectural Patterns

- **Jamstack Architecture:** Static site generation with serverless APIs - _Rationale:_ Optimal performance and scalability for admin interface with minimal infrastructure complexity
- **Component-Based UI:** Reusable React components with TypeScript - _Rationale:_ Maintainability and type safety across user management interface
- **Repository Pattern:** Abstract data access logic - _Rationale:_ Enables testing and future database migration flexibility from Supabase if needed
- **API Gateway Pattern:** Vercel Functions as single entry point - _Rationale:_ Centralized request handling, validation, and error management
- **Domain-Driven Design:** User entity as core domain model - _Rationale:_ Clear boundaries around user management functionality and 15-field data model
- **CQRS Lite:** Separate read/write operations for complex queries - _Rationale:_ Optimized performance for search/filter operations vs CRUD operations

## Tech Stack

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

## Data Models

### User

**Purpose:** Core entity representing a user in the system with comprehensive profile information for administrative management.

**Key Attributes:**
- id: string (UUID) - Primary identifier, auto-generated
- email: string - Unique email address, required for identification
- firstName: string - User's first name, required
- lastName: string - User's last name, required
- phone: string - Contact phone number, optional
- avatar: string - URL to profile image, optional
- status: 'active' | 'inactive' | 'suspended' - User status for filtering
- role: string - User role/type, configurable
- department: string - Organizational department, optional
- jobTitle: string - User's job position, optional
- dateOfBirth: Date - Birth date for demographics, optional
- address: string - Physical address, optional
- city: string - City location, optional
- country: string - Country location, optional
- notes: string - Administrative notes, optional

#### TypeScript Interface

```typescript
interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  status: 'active' | 'inactive' | 'suspended';
  role: string;
  department?: string;
  jobTitle?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  country?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  status?: 'active' | 'inactive' | 'suspended';
  role?: string;
  department?: string;
  jobTitle?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  country?: string;
  notes?: string;
}

interface UpdateUserRequest extends Partial<CreateUserRequest> {
  id: string;
}

interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  pageSize: number;
}
```

#### Relationships

- User has no direct relationships in MVP scope
- Future: User -> Department (many-to-one)
- Future: User -> Role (many-to-one)
- Future: User -> AuditLog (one-to-many)

## API Specification

### REST API Specification

```yaml
openapi: 3.0.0
info:
  title: User Management API
  version: 1.0.0
  description: RESTful API for managing user data with full CRUD operations, search, and CSV import/export capabilities
servers:
  - url: http://localhost:3000/api
    description: Local development server
  - url: https://your-app.vercel.app/api
    description: Production server

paths:
  /users:
    get:
      summary: Get paginated list of users
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: pageSize
          in: query
          schema:
            type: integer
            default: 25
            enum: [10, 25, 50]
        - name: search
          in: query
          schema:
            type: string
          description: Search by name or email
        - name: status
          in: query
          schema:
            type: string
            enum: [active, inactive, suspended]
        - name: sortBy
          in: query
          schema:
            type: string
            default: createdAt
        - name: sortOrder
          in: query
          schema:
            type: string
            enum: [asc, desc]
            default: desc
      responses:
        '200':
          description: User list retrieved successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UserListResponse'
        '400':
          description: Invalid query parameters
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

    post:
      summary: Create new user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateUserRequest'
      responses:
        '201':
          description: User created successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '400':
          description: Validation error
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ValidationErrorResponse'
        '409':
          description: Email already exists
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

  /users/{id}:
    get:
      summary: Get user by ID
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: User retrieved successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '404':
          description: User not found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

    put:
      summary: Update user
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UpdateUserRequest'
      responses:
        '200':
          description: User updated successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '400':
          description: Validation error
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ValidationErrorResponse'
        '404':
          description: User not found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

    delete:
      summary: Delete user
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        '204':
          description: User deleted successfully
        '404':
          description: User not found
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

  /users/export:
    get:
      summary: Export users to CSV
      parameters:
        - name: format
          in: query
          schema:
            type: string
            enum: [csv]
            default: csv
        - name: status
          in: query
          schema:
            type: string
            enum: [active, inactive, suspended]
      responses:
        '200':
          description: CSV export file
          content:
            text/csv:
              schema:
                type: string

  /users/import:
    post:
      summary: Import users from CSV
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              properties:
                file:
                  type: string
                  format: binary
                  description: CSV file with user data
      responses:
        '200':
          description: Import completed
          content:
            application/json:
              schema:
                type: object
                properties:
                  imported: 
                    type: integer
                  errors:
                    type: array
                    items:
                      type: object
                      properties:
                        row:
                          type: integer
                        error:
                          type: string
        '400':
          description: Invalid file format
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ErrorResponse'

components:
  schemas:
    User:
      type: object
      properties:
        id:
          type: string
          format: uuid
        email:
          type: string
          format: email
        firstName:
          type: string
        lastName:
          type: string
        phone:
          type: string
          nullable: true
        avatar:
          type: string
          nullable: true
        status:
          type: string
          enum: [active, inactive, suspended]
        role:
          type: string
        department:
          type: string
          nullable: true
        jobTitle:
          type: string
          nullable: true
        dateOfBirth:
          type: string
          format: date
          nullable: true
        address:
          type: string
          nullable: true
        city:
          type: string
          nullable: true
        country:
          type: string
          nullable: true
        notes:
          type: string
          nullable: true
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time

    CreateUserRequest:
      type: object
      required: [email, firstName, lastName]
      properties:
        email:
          type: string
          format: email
        firstName:
          type: string
          minLength: 1
        lastName:
          type: string
          minLength: 1
        phone:
          type: string
        avatar:
          type: string
        status:
          type: string
          enum: [active, inactive, suspended]
          default: active
        role:
          type: string
        department:
          type: string
        jobTitle:
          type: string
        dateOfBirth:
          type: string
          format: date
        address:
          type: string
        city:
          type: string
        country:
          type: string
        notes:
          type: string

    UpdateUserRequest:
      allOf:
        - $ref: '#/components/schemas/CreateUserRequest'
        - type: object
          required: [id]
          properties:
            id:
              type: string
              format: uuid

    UserListResponse:
      type: object
      properties:
        users:
          type: array
          items:
            $ref: '#/components/schemas/User'
        total:
          type: integer
        page:
          type: integer
        pageSize:
          type: integer

    ErrorResponse:
      type: object
      properties:
        error:
          type: object
          properties:
            code:
              type: string
            message:
              type: string
            timestamp:
              type: string
              format: date-time
            requestId:
              type: string

    ValidationErrorResponse:
      type: object
      properties:
        error:
          type: object
          properties:
            code:
              type: string
            message:
              type: string
            details:
              type: object
              additionalProperties:
                type: array
                items:
                  type: string
            timestamp:
              type: string
              format: date-time
            requestId:
              type: string
```

## Components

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
