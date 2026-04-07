# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### 课程超市平台 (`artifacts/course-market`)
- **Type**: React + Vite frontend-only MVP
- **Preview path**: `/` (root)
- **Purpose**: K12 teacher professional development platform — "高质量教学能力交付平台"
- **Tech**: React + Vite + TypeScript + Tailwind CSS + react-router-dom + shadcn/ui + framer-motion + recharts
- **Auth**: Mock auth stored in localStorage (no backend)
- **Data**: All mock data in `src/data/mockData.ts` (14 courses, 5 series); admin users in `src/data/adminUsers.ts` (12 users)
- **Accounts**:
  - Teacher: `teacher@edu.cn` / `123456`
  - Admin: `admin@edu.cn` / `123456`
- **Frontend Pages**:
  - `/login` — Login with quick-fill demo buttons
  - `/home` — Hero banner, recommended courses, hot series, subject categories, continue learning
  - `/courses` — Course list with multi-dimensional filtering (grade/subject/type/tags) + search
  - `/courses/:id` — Course detail with video placeholder, 能力包资源 (asset cards), lesson list, related courses
  - `/series` — Series/topic list
  - `/series/:id` — Series detail with learning roadmap
  - `/my-learning` — Learning history (in-progress, favorites, completed) with stats
  - `/profile` — User profile and stats
- **Admin Pages** (admin role only, separate AdminLayout with dark sidebar):
  - `/admin` → redirects to `/admin/overview`
  - `/admin/overview` — Dashboard with stat cards, top courses list, subject distribution
  - `/admin/courses` — Course CRUD (create, edit, delete) with search and table; in-memory state
  - `/admin/series` — Series CRUD with course selection, in-memory state
  - `/admin/users` — User management with role/status toggle, filter, CRUD; 12 mock users
  - `/admin/reports` — 3 recharts charts: bar (monthly trends), pie (subject distribution), horizontal bar (top courses); plus course type breakdown
- **Key components**: `CourseCard`, `SeriesCard`, `AssetCard`, `LessonList`, `FilterSidebar`, `Navbar`, `Layout`, `AdminLayout` (dark sidebar with 5 nav items)

### API Server (`artifacts/api-server`)
- **Type**: Express 5 backend
- **Preview path**: `/api`

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/course-market run dev` — run course market frontend locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
