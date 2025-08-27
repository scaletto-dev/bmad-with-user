# Technical Assumptions

### Repository Structure: Monorepo

Single repository containing both frontend and backend applications with shared TypeScript types and utilities. This approach enables better code sharing, simplified dependency management, and coordinated deployments essential for the 3-5 day development timeline.

### Service Architecture

**Jamstack with Serverless Functions:** Modern architecture combining static site generation (Next.js) with serverless API functions (Vercel Functions) and managed database (Supabase). This approach provides optimal performance for administrative interfaces while minimizing infrastructure complexity and enabling rapid local development.

### Testing Requirements

**Unit + Integration Testing:** Comprehensive testing strategy including unit tests for validation logic and business rules, integration tests for API endpoints and database operations, and component testing for React UI elements. End-to-end testing for critical user workflows (CRUD operations, CSV import/export) to ensure system reliability within the tight development timeline.

### Additional Technical Assumptions and Requests

- **Technology Stack:** TypeScript throughout (frontend and backend), Next.js 14+ for frontend framework, Vercel Functions for serverless API, Supabase PostgreSQL for database
- **UI Framework:** Tailwind CSS for styling with Headless UI for accessible components, following Project Brief preferences
- **State Management:** Zustand for lightweight client state management, appropriate for admin interface complexity
- **Validation Strategy:** Zod for shared validation schemas between frontend and backend, ensuring type safety and consistency
- **Development Environment:** Local-first development with npm workspaces for monorepo management
- **Build and Deployment:** Vercel platform for zero-config deployment, automatic CI/CD pipeline
- **Database Schema:** 15-field user table with UUID primary keys, audit timestamps, and proper indexing for search performance
- **Import/Export:** PapaParse library for CSV processing with comprehensive error handling and data type conversion
- **Performance Requirements:** Support for 1000+ user records with sub-2-second page loads and real-time validation feedback
