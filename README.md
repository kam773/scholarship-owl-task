# Admissions Readiness Dashboard

A full-stack app that helps students track their readiness for higher-ed program applications. Students create a profile, browse programs, and get a personalised checklist with a readiness score and timeline.

[![Watch demo](https://cdn.loom.com/sessions/thumbnails/4c1ca266850041888c36f2d05c1dfbf0-with-play.gif)](https://www.loom.com/share/4c1ca266850041888c36f2d05c1dfbf0)

## Architecture

```
scholarship-owl-task/
├── packages/
│   └── types/          # Shared Zod schemas + TypeScript models
└── apps/
    ├── api/            # Express REST API — port 3100
    │   └── src/features/
    │       ├── programs/   # Program catalog
    │       ├── profiles/   # Student profiles
    │       └── checklist/  # Checklist, readiness score, timeline
    └── ui/             # Nuxt 3 SPA — port 3000
        └── app/features/
            ├── onboarding/ # Profile creation & editing
            ├── programs/   # Program catalog + detail
            └── dashboard/  # Checklist + readiness + reminders
```

The API uses an OOP pattern: **Service → Controller → Router**. Services handle all DB access, controllers coordinate services, router factory functions wire everything together. Services are instantiated once in `createApp()` and injected via constructor — no DI framework needed.

## Tech Stack

| Layer      | Tech                            |
| ---------- | ------------------------------- |
| Monorepo   | Turborepo + pnpm workspaces     |
| API        | Express 5 + TypeScript          |
| Database   | SQLite via `better-sqlite3`     |
| Validation | Zod — shared between API and UI |
| UI         | Nuxt 3 (SPA mode) + TypeScript  |
| Styling    | Tailwind CSS                    |
| Tests      | Vitest + Supertest (API), Playwright (UI E2E) |

## Features

### Required

- **Student profile** — create a profile with name, email, education level, GPA, test scores (SAT/GRE/GMAT/TOEFL), and target term, full client-side validation with field-level error messages including nested test score fields
- **Program catalog** — browse 11 programs across MSc / MBA / JD / MD degrees, filter by degree type or search by name, paginated API
- **Program detail** — view full requirements list grouped by type (Documents, Test Scores, Essays, Letters, Interview), each tagged as required or optional
- **Checklist generation** — selecting a program creates a personalised checklist, due dates computed per requirement from the program deadline minus the requirement's offset
- **Checklist management** — toggle items between `pending` / `in_progress` / `complete`, add freeform notes per item saved on blur
- **Readiness score** — percentage of required items completed, updates silently after each toggle without resetting scroll position
- **Timeline** — all checklist items ordered by due date, each with a status badge (`upcoming` / `due soon` / `overdue` / `done`)
- **Tests** — API integration tests (Vitest + Supertest): profile CRUD, validation, duplicate email, checklist generation, idempotency; UI E2E tests (Playwright + Page Object Model): full onboarding flow, program catalog search and filtering, program detail, checklist interaction, readiness score sync

### Extra

- **Reminder banners** — dashboard shows a red alert for overdue items and an amber warning for items due within 14 days, computed from existing timeline data, no extra requests
- **Breadcrumb navigation** — `Programs → [Program Name]` on the detail page, `Programs → [Program Name] → My Checklist` on the dashboard with a working back-link to the detail page

## Getting Started

**Prerequisites:** Node.js ≥ 20, pnpm ≥ 9

```bash
git clone <repo>
cd scholarship-owl-task
pnpm install
```

```bash
# Both apps simultaneously (recommended)
pnpm dev

# Or individually
# Terminal 1 — API (http://localhost:3100)
pnpm --filter @repo/api dev

# Terminal 2 — UI (http://localhost:3000)
pnpm --filter @repo/ui dev
```

The database is created and seeded automatically on first API start.

## API

| Method  | Path                       | Description                                             |
| ------- | -------------------------- | ------------------------------------------------------- |
| `GET`   | `/api/programs`            | List programs (`search`, `degreeType`, `page`, `limit`) |
| `GET`   | `/api/programs/:id`        | Program detail with requirements                        |
| `POST`  | `/api/profiles`            | Create student profile                                  |
| `GET`   | `/api/profiles/:id`        | Get student profile                                     |
| `PATCH` | `/api/profiles/:id`        | Update student profile                                  |
| `POST`  | `/api/checklist`           | Generate checklist for a profile + program              |
| `GET`   | `/api/checklist`           | Get checklist items (`profileId`, `programId`)          |
| `PATCH` | `/api/checklist/:id`       | Update item status + notes                              |
| `GET`   | `/api/checklist/readiness` | Readiness score, missing items, next milestones         |
| `GET`   | `/api/checklist/timeline`  | Timeline events ordered by due date                     |

## Tests

```bash
pnpm test                            # run all tests (API + UI E2E)
pnpm --filter @repo/api test         # API integration tests only (Vitest + Supertest)
pnpm --filter @repo/ui test          # UI E2E tests only (Playwright)
pnpm --filter @repo/ui test:headed   # UI E2E with visible browser
pnpm --filter @repo/ui test:ui       # Playwright interactive UI mode
```

The Playwright suite covers 19 tests across 3 spec files using the Page Object Model pattern (`e2e/pages/`). If `pnpm dev` is already running, tests reuse the existing servers and complete in ~12 seconds.

## Architecture Decisions

See [`docs/ADR.md`](./docs/ADR.md).
