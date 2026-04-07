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
- **State management**: `LearningContext` (localStorage-persisted enrollment, progress, favorites, certificates)
- **Initial demo records**: c1=65%, c3=100%, c6=30%, c14=100% complete; c3 & c14 have earned certificates
- **Portal System** (dual-portal login):
  - `/portal` — Dark full-screen portal selection: two cards to enter 教师学习平台 or 管理后台
  - `/login` — Teacher portal login: split-screen, blue/indigo gradient left + white form right; teacher quick-fill
  - `/admin/login` — Admin portal login: dark slate theme; feature list left + dark form right; admin quick-fill; rejects non-admin roles
  - Root `/` redirects to `/portal` when unauthenticated; admin routes redirect to `/admin/login`
- **Frontend Pages**:
  - `/login` — Teacher portal login
  - `/home` — Hero banner, recommended courses, hot series, subject categories, continue learning
  - `/courses` — Course list with multi-dimensional filtering (grade/subject/type/tags) + search
  - `/courses/:id` — **Udemy-style** course detail: dark slate hero, rating/enrollment stats, enroll flow, curriculum accordion sidebar, active lecture player, mark-complete button, materials download, tabbed content (概述/大纲目录/讲师简介)
  - `/certificate/:id` — Printable certificate page (only accessible if course is 100% complete and certificate enabled)
  - `/series` — Series/topic list
  - `/series/:id` — Series detail with learning roadmap
  - `/my-learning` — 4-tab learning hub: 学习中 (progress bars), 已完成, 我的证书, 已收藏; with 4 stat cards
  - `/profile` — User profile and stats
- **Admin Pages** (admin role only, separate AdminLayout with dark sidebar):
  - `/admin` → redirects to `/admin/overview`
  - `/admin/overview` — Dashboard with stat cards, top courses list, subject distribution
  - `/admin/courses` — Course list with 4 stat cards, 章节/讲次 column; links to editor
  - `/admin/courses/:id` — **3-tab course editor**: 基本信息 (metadata form), 课程大纲 (sections/lectures accordion with video+materials upload simulation), 结业证书 (certificate settings)
  - `/admin/series` — Series CRUD with course selection, in-memory state
  - `/admin/users` — User management with role/status toggle, filter, CRUD; 12 mock users
  - `/admin/reports` — 3 recharts charts: bar (monthly trends), pie (subject distribution), horizontal bar (top courses)
  - `/admin/dictionary` — **字典管理**: 3-pane data dictionary hub (groups → dicts → items); full CRUD with enable/disable, reorder, color picker; DictContext provides data to all consumers
- **Data model**: Course has `sections[]` → `lectures[]` → `materials[]`; `certificate` object; `whatYouLearn`, `requirements`, `targetAudience`, `instructorBio`
- **Dictionary codes**: SUBJECT, GRADE, COURSE_TYPE, COURSE_TAG, LEVEL, USER_ROLE, USER_STATUS, COURSE_STATUS, LECTURE_TYPE
- **DictContext** (`src/contexts/DictContext.tsx`): `getEnabledItems(code)` used by course-editor dropdowns and tag chips; changing dict items updates all consumers live
- **Key components**: `CourseCard`, `SeriesCard`, `FilterSidebar`, `Navbar`, `Layout`, `AdminLayout`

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
