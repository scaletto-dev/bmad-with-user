# User Management Web Application

A modern user management system built with Next.js, TypeScript, and Supabase.

## 🚀 Quick Start

### Prerequisites

- Node.js 18.0.0 or later
- npm 9.0.0 or later

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   # Copy the example environment file
   cp apps/web/.env.example apps/web/.env.local
   ```

4. Configure your environment variables in `apps/web/.env.local`:
   ```env
   # Database Configuration (Supabase)
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   
   # Next.js Public Variables (for frontend access)
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   
   # Next.js Configuration
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_API_URL=http://localhost:3000/api
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

This is a monorepo using npm workspaces:

```
user-management-app/
├── apps/
│   └── web/                 # Next.js frontend application
├── packages/
│   └── shared/              # Shared types and utilities
├── docs/                    # Project documentation
└── package.json            # Root workspace configuration
```

## 🛠 Available Scripts

### Root Level Commands
- `npm run dev` - Start development server
- `npm run build` - Build all workspaces
- `npm test` - Run tests across all workspaces
- `npm run lint` - Run linting across all workspaces
- `npm run type-check` - Run TypeScript type checking

### Workspace-Specific Commands
- `npm run dev --workspace=apps/web` - Start only the web app
- `npm run build --workspace=packages/shared` - Build only shared package

## 🌟 Features

- **Modern Stack**: Next.js 14+, TypeScript 5.3+, Tailwind CSS
- **Type Safety**: Comprehensive TypeScript types and Zod validation
- **Monorepo**: Organized with npm workspaces for scalability
- **API Routes**: Vercel Functions for serverless backend
- **Database**: Supabase PostgreSQL with real-time features
- **Testing**: Vitest and React Testing Library
- **Code Quality**: ESLint, Prettier, and TypeScript strict mode

## 📚 Architecture

### Tech Stack
- **Frontend**: Next.js 14+, React, TypeScript, Tailwind CSS
- **Backend**: Vercel Functions (Next.js API Routes)
- **Database**: Supabase PostgreSQL
- **Testing**: Vitest, React Testing Library, Playwright
- **Deployment**: Vercel

### Key Components
- **User Management**: CRUD operations for user data
- **15-Field User Model**: Comprehensive user profiles
- **Responsive Design**: Mobile-first approach
- **Real-time Updates**: Supabase real-time subscriptions
- **CSV Import/Export**: Bulk user data operations

## 🔧 Development

### Environment Variables

Create a `.env.local` file in `apps/web/` with the following variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `SUPABASE_URL` | Your Supabase project URL | Yes |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |
| `NEXT_PUBLIC_APP_URL` | Frontend application URL | Yes |
| `NEXT_PUBLIC_API_URL` | API base URL | Yes |
| `PORT` | Development server port | No (default: 3000) |

### Adding New Features

1. Create new types in `packages/shared/src/types/`
2. Add validation schemas in `packages/shared/src/schemas/`
3. Implement API routes in `apps/web/src/pages/api/`
4. Build UI components in `apps/web/src/components/`
5. Add tests alongside your code

### Code Style

This project uses:
- **ESLint** for code linting
- **Prettier** for code formatting
- **TypeScript strict mode** for type safety
- **Tailwind CSS** for styling

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment

1. Build the application:
   ```bash
   npm run build
   ```

2. Deploy the `apps/web/.next` directory to your hosting provider

## 📝 Contributing

1. Follow the existing code style and patterns
2. Add tests for new features
3. Update documentation as needed
4. Run linting and tests before committing

## 📄 License

MIT License - see LICENSE file for details
