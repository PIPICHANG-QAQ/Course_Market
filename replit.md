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
- **Key components**: `CourseCard`, `SeriesCard`, `FilterSidebar`, `Navbar`, `Layout`, `AdminLayout`, `CreatorLayout`
- **Creator Space** (`/creator-space/*`):
  - Access: only users with role `creator` or `admin`; non-creator users redirected to `/home`
  - Uses `CreatorLayout` sidebar with nav items: 数据看板 (`/creator-space`), 我的课程 (`/creator-space/courses`), 上传课程 (`/creator-space/new`)
  - `/creator-space` — Dashboard: 4 stat cards (总课程数, 已发布, 总报名人数, 平均评分) + recharts line/bar charts (7-day enrollment trend, course rating distribution)
  - `/creator-space/courses` — Creator's course list table with status badges
  - `/creator-space/new` — Upload/create new course
  - `/creator-space/courses/:id` — Edit specific course (reuses admin course editor)
- **Rating System** (in `LearningContext`):
  - `CourseRating` type: `{ courseId, userId, rating (1-5), comment, timestamp }`
  - `submitRating(courseId, rating, comment)` — stores to localStorage key `course_market_ratings`
  - `hasRated(courseId)` — prevents duplicate ratings per course per user
  - `getCourseRatings(courseId)` — returns all reviews for a course
  - Course detail page `/courses/:id` has "课程评价" tab showing reviews; "提交评分" button appears when enrolled and meets completion criteria
- **Course Required Lectures** (`requiredLectureIds: string[]` on `Course` type):
  - Admin course editor (课程大纲 tab) shows "结课必修" checkbox per lecture
  - Empty `requiredLectureIds` = all lectures required (standard completion)
- **Accounts** (creator added):
  - Teacher: `teacher@edu.cn` / `123456`
  - Creator: `creator@edu.cn` / `123456`
  - Admin: `admin@edu.cn` / `123456`

### API Server (`artifacts/api-server`)
- **Type**: Express 5 backend
- **Preview path**: `/api`
- **Auth**: JWT cookie-based (`httpOnly`, 7-day expiry); `JWT_SECRET` env var (fail-fast in production)
- **Middleware**: cookie-parser, CORS (credentials), pino-http logging
- **Route modules** (all in `src/routes/`):
  - `auth.ts` — POST `/auth/login`, POST `/auth/logout`, GET `/auth/me`
  - `users.ts` — CRUD `/users` (admin-only)
  - `courses.ts` — GET `/courses` (public), GET `/courses/:id` (with sections/lectures/materials/attachments/certificate), POST/PUT/DELETE (admin/creator)
  - `series.ts` — CRUD `/series` (public read, admin/creator write)
  - `learning.ts` — POST `/learning/enroll`, GET `/learning/records`, PUT `/learning/progress`, PATCH `/learning/favorite` (all require auth)
  - `ratings.ts` — GET `/ratings?courseId=`, POST `/ratings` (auth required)
  - `organizations.ts` — CRUD `/organizations` (admin-only)
  - `dictionary.ts` — GET `/dicts` (public), POST/PUT/DELETE groups & items (admin-only)
  - `homepage.ts` — GET/PUT `/homepage-config` (public read, admin write)
  - `certificates.ts` — GET `/certificates/:courseId` (auth required, must have completed course)
- **Auth lib**: `src/lib/auth.ts` — `signToken`, `requireAuth`, `requireRole(...roles)` middleware
- **Zod validation**: All request bodies and query params validated via generated `@workspace/api-zod` schemas (safeParse)
- **DB queries**: Drizzle ORM relational queries with `db.query.*` for nested includes

## Database Schema (`lib/db`)

14 PostgreSQL tables defined via Drizzle ORM in `lib/db/src/schema/`:
- **organizations** — school/institution records (12 orgs)
- **users** — teacher/admin/creator accounts (13 users), FK → organizations
- **courses** — 14 courses with metadata, tags (jsonb), related_course_ids (jsonb)
- **course_sections** — sections within a course, FK → courses
- **course_lectures** — lectures within a section, FK → course_sections
- **course_materials** — downloadable files per lecture, FK → course_lectures
- **course_attachments** — course-level downloadable resources, FK → courses
- **course_certificates** — 1:1 with course, template/custom mode
- **learning_records** — user progress per course, unique(user_id, course_id)
- **course_ratings** — user reviews, unique(course_id, user_id)
- **series** — curated course collections with course_ids (jsonb)
- **dict_groups** — dictionary category groups (4 groups)
- **dict_items** — dictionary entries with dict_code, label, value (62 items)
- **homepage_config** — singleton row for hero, stats, featured courses

Schema files: `organizations.ts`, `users.ts`, `courses.ts`, `learning.ts`, `series.ts`, `dicts.ts`, `homepage.ts`
Seed script: `lib/db/src/seed.ts` (idempotent: truncates + re-inserts)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/db run seed` — seed database with mock data
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/course-market run dev` — run course market frontend locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
