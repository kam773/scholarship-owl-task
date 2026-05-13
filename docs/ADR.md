# Architecture Decision Records

Architectural trade-offs made during the design and build of Admissions Readiness Dashboard.

---

## ADR-001 — SQLite over PostgreSQL

**Status:** Accepted

**Context:**
The project is a self-contained task submission. It needs persistent storage but must run with zero external dependencies — no Docker, no cloud account, no connection string setup.

**Decision:**
Use `better-sqlite3` (synchronous, embedded SQLite) as the database.

**Consequences:**

- ✅ Zero setup — database file is created automatically on first run
- ✅ Synchronous API fits Express's synchronous handler style; no async/await noise in services
- ✅ Fully supports transactions, foreign keys, and `RETURNING *`
- ❌ Not suitable for multiple concurrent writers (single-writer lock)
- ❌ Cannot be scaled horizontally
- ❌ Would need to be replaced with PostgreSQL/MySQL for a production deployment

---

## ADR-002 — REST over GraphQL

**Status:** Accepted

**Context:**
The dashboard fetches several related datasets: program, checklist items, readiness score, and timeline. GraphQL would allow the client to request exactly what it needs in one round trip.

**Decision:**
Use plain REST endpoints, one per resource/concern.

**Consequences:**

- ✅ No schema, no resolvers, no tooling — faster to build and easier to read
- ✅ Standard HTTP semantics (status codes, methods) understood by everyone
- ✅ Sufficient for the current data model which is not deeply nested
- ❌ Dashboard makes 4 parallel fetches on load instead of 1 GraphQL query
- ❌ Over-fetching — `GET /api/programs` always returns requirements even when listing

---

## ADR-003 — No authentication (cookie-stored profileId)

**Status:** Accepted — development only

**Context:**
Authentication is explicitly out of scope for the task. However, the app still needs to associate a browser session with a student profile across page navigations and refreshes.

**Decision:**
Store the `profileId` UUID in a Nuxt `useCookie` (client-readable, 7-day expiry). Any visitor who knows the UUID can access that profile.

**Consequences:**

- ✅ Zero backend auth complexity, no token refresh logic
- ✅ Persists across refreshes and browser restarts within the expiry window
- ❌ No real security — `profileId` is not a secret
- ❌ No logout, no multi-device sync

---

## ADR-004 — OOP service/controller pattern (no DI framework)

**Status:** Accepted

**Context:**
The API needs a structure that separates data access from HTTP handling, keeps business logic testable, and makes dependencies explicit — without adding a heavy framework.

**Decision:**
Each feature slice has a **Service** (DB access), a **Controller** (HTTP coordination), and a **router factory function** that wires them together. Services are instantiated once in `createApp()` and injected via constructor arguments. No decorators, no IoC container.

**Consequences:**

- ✅ Dependencies are explicit — easy to see what each class needs
- ✅ Services can be unit-tested by passing an in-memory SQLite DB directly
- ✅ `ReadinessService` is a pure computation class — no DB, trivially testable
- ❌ Manual wiring in `createApp()` grows linearly with the number of services
- ❌ No automatic lifecycle management (would need a DI framework for a larger codebase)

---

## ADR-005 — Shared `packages/types` for Zod schemas and TypeScript models

**Status:** Accepted

**Context:**
API and UI both need the same data shapes — for API validation (Zod) and UI form validation (Zod) and TypeScript types. Duplicating these would cause drift.

**Decision:**
All Zod schemas and inferred TypeScript types live in `packages/types`, published as a workspace package (`@repo/types`). Both `apps/api` and `apps/ui` import from it.

**Consequences:**

- ✅ Single source of truth — change a field once, both sides update
- ✅ UI validation (form) and API validation (middleware) use identical schemas
- ✅ TypeScript errors cross-package catch shape mismatches at compile time
- ❌ Any breaking schema change requires both API and UI to be updated simultaneously — no independent versioning

---

## ADR-006 — Optimistic UI for checklist item toggles

**Status:** Accepted

**Context:**
The checklist is the most interactive part of the UI. Users toggle items frequently and expect instant feedback. Waiting for the API round trip before updating the checkbox would feel sluggish.

**Decision:**
On toggle, update the item's status in local state immediately (optimistic), then send the PATCH. If the PATCH fails, revert the local state.

**Consequences:**

- ✅ Instant feedback — checkbox responds on click with no perceived latency
- ✅ No scroll reset — only sidebar data is refetched, not the whole page
- ✅ Graceful rollback on network errors
- ❌ Brief inconsistency between local state and server if the PATCH fails mid-flight

---

## ADR-007 — Nuxt 3 SPA mode (no SSR)

**Status:** Accepted

**Context:**
The app is a personal dashboard — all content is user-specific and cannot be usefully pre-rendered. SSR would add deployment complexity with no SEO or performance benefit.

**Decision:**
Set `ssr: false` in `nuxt.config.ts`. The app is a pure client-side SPA, served as static files.

**Consequences:**

- ✅ Frontend can be deployed to any static host (Vercel, Netlify)
- ✅ No hydration mismatches, no server-only vs client-only code split needed
- ✅ `useCookie`, `useId`, and browser APIs work identically in all lifecycle hooks
- ❌ No SEO (acceptable — the content is behind a profile, not public)
- ❌ Slower initial load on slow connections compared to SSR (no streamed HTML)

---

## What I Would Improve With More Time

### Authentication

Replace the cookie-stored `profileId` with a real auth flow — `POST /api/auth/register` + `POST /api/auth/login` returning a JWT in an `HttpOnly; Secure; SameSite=Lax` cookie. The server validates the token in middleware and attaches `profileId` to the request. The frontend never handles the ID directly.

### Multiple programs per profile _(optional stretch — spec)_

Currently a student can only track one program at a time. A real admissions process involves applying to 5–10 schools simultaneously. The data model already supports it (checklist items are keyed by `profileId + programId`) — the missing piece is a dashboard overview page that lists all selected programs with their individual readiness scores side by side.

### Search debounce

`usePrograms` watches the search input and fires a request on every keystroke. Fine for 11 seeded programs, but against a real dataset it would hammer the API. The fix is a ~300ms debounce — `watchDebounced` from VueUse or a manual `setTimeout` in the watcher.

### Proper error boundaries

There are no Vue `<ErrorBoundary>` components. An unhandled fetch error in a nested component can silently break part of the UI. Each major section (checklist, timeline, score) should render a contained error state rather than propagating upward.

### Rate limiting

The API has no rate limiting. Adding `express-rate-limit` on write endpoints (`POST /api/profiles`, `POST /api/checklist`, `PATCH /api/checklist/:id`) would prevent abuse in a multi-user deployment.

### Database migrations

The schema is currently applied via `db.exec(schema.sql)` using `CREATE TABLE IF NOT EXISTS`. This works for initial setup but makes schema changes risky — altering a column requires manual intervention. A migration tool (e.g. `better-sqlite3-migrations` or Drizzle ORM) would track applied migrations and run only the delta.

### CI pipeline

No CI exists. A basic GitHub Actions workflow running `turbo run build lint test` on every pull request would catch regressions before merge.
