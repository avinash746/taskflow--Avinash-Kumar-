# TaskFlow — Frontend

A task management application frontend built with React + TypeScript, supporting full project and task workflows with JWT authentication.

---

## 1. Overview

TaskFlow is a minimal but complete task management UI. Users can register or log in, create projects, add tasks with status/priority/due date/assignee, and manage their work through a Kanban-style board view.

**Stack:**
- React 18 + TypeScript
- React Router v6 (client-side routing)
- Axios (HTTP client)
- MSW (Mock Service Worker) — in-browser mock API for frontend-only mode
- Vite (build tool)
- Nginx (production container)
- No component library — custom design system built from scratch

---

## 2. Architecture Decisions

**Custom CSS design system over a component library.**
I opted for a hand-rolled CSS design system using CSS custom properties rather than importing shadcn/ui or MUI. This keeps the bundle smaller, avoids fighting library conventions, and gives the UI a distinctive feel. Trade-off: more upfront CSS work.

**MSW for mock API.**
[Mock Service Worker](https://mswjs.io/) intercepts network requests at the Service Worker level, making it completely transparent to the app code. The same `axios` calls work whether hitting the real backend or the mock — no conditional logic in components. This is the right tool for a frontend-only submission.

**Optimistic UI on task status changes.**
When a user clicks the status badge on a task, the UI updates immediately and the PATCH fires in the background. On error, the original state is restored and a toast appears. This keeps interactions feeling instant.

**Flat context over a state library.**
Auth state and toast notifications live in simple React contexts. For this scale, Redux or Zustand would be premature. If the app grew to include real-time updates or complex shared cache, I'd reach for React Query + a proper store.

**Board view grouped by status.**
Tasks are rendered in three columns (To Do / In Progress / Done) on the project detail page. Filters are applied client-side to keep the UX snappy.

**What I intentionally left out:**
- Drag-and-drop (would add next with `@dnd-kit`)
- Dark/light toggle (app is dark-only for now; token-based theming is in place for easy extension)
- Pagination (out of scope for mock API scale)
- Real-time updates (would require backend SSE/WS support)

---

## 3. Running Locally

Requires: **Docker** and **Docker Compose** (or Node 20+ for dev mode).

### With Docker (production build)

```bash
git clone https://github.com/your-name/taskflow-frontend
cd taskflow-frontend
cp .env.example .env
docker compose up --build
# App available at http://localhost:3000
```

### With Node (dev mode — recommended for development)

```bash
git clone https://github.com/your-name/taskflow-frontend
cd taskflow-frontend
cp .env.example .env
npm install
npx msw init public --save    # generates public/mockServiceWorker.js
npm run dev
# App available at http://localhost:3000
```

> **Note:** When running in dev mode with `VITE_USE_MOCK=true`, you must run `npx msw init public --save` once to copy the MSW service worker script into the `public/` directory.

---

## 4. Running Migrations

Not applicable — this is a frontend-only submission using MSW for mock data. No database or migrations are needed.

---

## 5. Test Credentials

The mock API is seeded with a test user. You can log in immediately with:

```
Email:    test@example.com
Password: password123
```

Or register a new account — the mock handler will accept any email/password combination not already registered in the in-memory store.

**Seeded data includes:**
- 1 user (Jane Doe)
- 2 projects (Website Redesign, Mobile App v2)
- 4 tasks across those projects with different statuses (todo, in_progress, done)

---

## 6. API Reference

The frontend is built against the mock API spec from Appendix A. All endpoints are listed below.

### Base URL
```
http://localhost:4000
```
(intercepted by MSW in-browser; no server runs on this port)

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register — body: `{ name, email, password }` → `{ token, user }` |
| POST | `/auth/login` | Login — body: `{ email, password }` → `{ token, user }` |

### Projects
| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects` | List projects → `{ projects: [...] }` |
| POST | `/projects` | Create — body: `{ name, description? }` → project |
| GET | `/projects/:id` | Project + tasks → `{ ...project, tasks: [...] }` |
| PATCH | `/projects/:id` | Update — body: `{ name?, description? }` → project |
| DELETE | `/projects/:id` | Delete → 204 |

### Tasks
| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects/:id/tasks` | List, supports `?status=` and `?assignee=` |
| POST | `/projects/:id/tasks` | Create — body: `{ title, description?, priority?, assignee_id?, due_date? }` |
| PATCH | `/tasks/:id` | Update — body: all fields optional |
| DELETE | `/tasks/:id` | Delete → 204 |

All protected endpoints require `Authorization: Bearer <token>`.

---

## 7. What I'd Do With More Time

**Drag-and-drop.** The Kanban board would be much more satisfying with `@dnd-kit/core` for dragging tasks between status columns. The data model already supports it — it's purely a UI addition.

**Proper assignee UX.** Right now assignees are referenced by UUID in a plain text input, which is terrible UX. With a real backend I'd fetch project members and show a searchable dropdown of names.

**React Query.** I'd replace the manual `useState` + `useEffect` data fetching with React Query for proper cache invalidation, background refetching, and built-in loading/error states. The current approach works but is verbose.

**More comprehensive error handling.** Network errors, 503s, and timeout scenarios aren't given distinct treatment — they all fall through to a generic toast. I'd add retry logic and distinguish between transient and permanent errors.

**Accessibility audit.** Focus management in modals, keyboard navigation on the board, proper ARIA labels on icon buttons — these all need a pass.

**Tests.** I'd add Vitest + React Testing Library for component unit tests and Playwright for e2e flows (login → create project → add task → change status).

**Pagination.** The projects and tasks lists are unbounded. For real usage I'd add cursor-based pagination on the list endpoints and infinite scroll on the frontend.
