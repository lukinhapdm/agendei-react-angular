# Agendei

[![CI](https://github.com/lukinhapdm/agendei-react-angular/actions/workflows/ci.yml/badge.svg)](https://github.com/lukinhapdm/agendei-react-angular/actions/workflows/ci.yml)

Online booking platform for small businesses (barbershops, salons, studios). Customers pick a service, see the free time slots and book in a few taps. Owners manage their calendar, services, opening hours and business profile, and follow their metrics in real time.

A portfolio and learning project built as a **monorepo with two front-ends in different frameworks** (React and Angular) on top of the same Supabase back-end, to compare both ecosystems solving the same problems. A NestJS REST API exposes the same domain to other clients.

| App                        | Audience  | Stack   | Production                                                                               |
| -------------------------- | --------- | ------- | ---------------------------------------------------------------------------------------- |
| [`apps/web`](apps/web)     | Customers | React   | [agendei-react-angular.vercel.app](https://agendei-react-angular.vercel.app)             |
| [`apps/admin`](apps/admin) | Owners    | Angular | [agendei-react-angular-admin.vercel.app](https://agendei-react-angular-admin.vercel.app) |
| [`apps/api`](apps/api)     | Clients   | NestJS  | Swagger at `/docs`                                                                       |

> The UI is in Brazilian Portuguese, since the product targets Brazilian businesses.

## Screenshots

### Customer app (React)

| Home                                   | Business page                                       | Picking a time slot                                   |
| -------------------------------------- | --------------------------------------------------- | ----------------------------------------------------- |
| ![Home](docs/screenshots/web-home.png) | ![Business page](docs/screenshots/web-business.png) | ![Time slot picker](docs/screenshots/web-booking.png) |

| Confirmation                                      | My appointments (dark theme)                                      |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| ![Confirmation](docs/screenshots/web-confirm.png) | ![My appointments](docs/screenshots/web-my-appointments-dark.png) |

### Owner dashboard (Angular)

![Dashboard](docs/screenshots/admin-dashboard.png)

| Agenda (mobile)                                     | Business profile (mobile)                                       | Login (dark theme)                              |
| --------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------- |
| ![Agenda](docs/screenshots/admin-agenda-mobile.png) | ![Business profile](docs/screenshots/admin-business-mobile.png) | ![Login](docs/screenshots/admin-login-dark.png) |

## Features

**Customer (web)**

- Public business page by link (`/b/:slug`) with logo, description, WhatsApp/phone, address on Google Maps, an "open now" badge, services and opening hours
- Step-by-step booking flow, with slots grouped by morning, afternoon and evening
- Free slots computed in the database, always in the business time zone regardless of the browser's
- Passwordless login via magic link, returning to the exact slot the customer chose
- Confirmation with validation (Zod) and a warning when someone else books the slot first
- "My appointments" with optimistic cancellation
- Automatic, light or dark theme, mobile-first layout and reduced-motion support

**Owner (admin)**

- Sign-up and business onboarding (name, public link, time zone)
- Business profile: description, phone/WhatsApp, address and logo upload (Supabase Storage); the public link is locked after creation
- Services CRUD with durations in multiples of 5 min and prices in cents
- Weekly opening hours with several ranges per day, plus time off
- Daily and weekly agenda with quick actions (confirm, complete) and **new bookings in real time**
- Dashboard with metrics, a 14-day chart and a services ranking
- Bottom navigation on mobile

## Architecture

```mermaid
flowchart LR
  subgraph Monorepo["Monorepo (pnpm + Turborepo)"]
    web["apps/web<br/>React 19 + Vite"]
    admin["apps/admin<br/>Angular 22"]
    shared["packages/shared<br/>DB types, Zod, dates"]
    web --> shared
    api["apps/api<br/>NestJS 12"]
    admin --> shared
    api --> shared
  end

  subgraph Supabase
    auth["Auth<br/>magic link / password"]
    db[("Postgres<br/>RLS + constraints")]
    rpc["RPCs<br/>get_available_slots<br/>book_appointment"]
    storage["Storage<br/>business-logos"]
    rt["Realtime"]
    rpc --> db
    db --> rt
  end

  web -->|supabase-js| auth & rpc & db
  api -->|supabase-js + user JWT| auth & rpc & db
  admin -->|supabase-js| auth & db & storage
  rt -->|new bookings| admin

  gh["GitHub Actions<br/>lint, types, tests, e2e"] -.->|every push| Monorepo
  vercel["Vercel<br/>2 projects"] -.->|deploy from main| web & admin
```

### Booking flow

```mermaid
sequenceDiagram
  actor C as Customer
  participant W as Web (React)
  participant A as Supabase Auth
  participant DB as Postgres
  participant AD as Admin (Angular)

  C->>W: picks service and day
  W->>DB: rpc get_available_slots
  DB-->>W: free slots (UTC)
  C->>W: picks a slot and "Continue"
  W->>A: signInWithOtp (magic link)
  A-->>C: e-mail with link
  C->>W: opens the link (session + same URL)
  C->>W: confirms name and phone
  W->>DB: rpc book_appointment
  alt slot still free
    DB-->>W: pending appointment
    DB-)AD: Realtime: new booking
  else someone booked it first
    DB-->>W: slot_unavailable
    W-->>C: warning + refreshed slots
  end
```

### Key decisions

- **Business rules live in the database.** Overlapping bookings are prevented by an `EXCLUDE` constraint on `tstzrange`; permissions are RLS policies; booking is only possible through the `book_appointment` RPC; a trigger keeps the public slug immutable. The apps only display data: even a direct API call can't bypass the rules.
- **Multi-tenant by `business_id`.** Each owner can only read and change their own business data (`is_business_owner()` in the policies, including Storage).
- **Unambiguous time and money.** Times are stored in UTC and shown in the business time zone (`@date-fns/tz`); amounts are stored in cents.
- **End-to-end types.** TypeScript types are generated from the Postgres schema and shared through `packages/shared`; supabase-js `select`s infer the shape of embeds.
- **State in the URL (web).** Service, day and slot live in the query string: the link can be shared, the back button works and the magic-link login brings the customer back to the same point.
- **Feature-based structure.** Each feature has a `data/` folder (repository + queries) isolating Supabase access from the screens.
- **One visual identity, two frameworks.** The same violet → pink palette and typography are implemented with Tailwind 4 tokens on the web and a custom Material 3 theme on the admin.

### Data model

```mermaid
erDiagram
  profiles ||--o| businesses : owns
  businesses ||--o{ services : offers
  businesses ||--o{ working_hours : "opens on"
  businesses ||--o{ time_off : "closes on"
  businesses ||--o{ appointments : receives
  services ||--o{ appointments : "is booked in"
  profiles ||--o{ appointments : books

  profiles {
    uuid id PK "= auth.users.id"
    text full_name
    text phone
    user_role role "owner | customer"
  }
  businesses {
    uuid id PK
    text slug UK "immutable"
    text timezone
    text description
    text phone
    bool phone_is_whatsapp
    text address
    text logo_url
    uuid owner_id FK
  }
  services {
    uuid id PK
    int duration_min "multiple of 5"
    int price_cents
    bool active
  }
  working_hours {
    smallint weekday "0 = Sunday"
    time start_time
    time end_time
  }
  time_off {
    timestamptz starts_at
    timestamptz ends_at
  }
  appointments {
    uuid id PK
    timestamptz starts_at
    timestamptz ends_at
    appointment_status status "pending | confirmed | cancelled | completed"
  }
```

## REST API

`apps/api` is a NestJS 12 app that exposes the booking domain over REST. It has no database access of its own: each request uses supabase-js with the caller's JWT, so the same RLS policies and RPCs protect the data. Interactive docs (Swagger) are served at `/docs`.

| Method  | Route                         | Auth   | Description                              |
| ------- | ----------------------------- | ------ | ---------------------------------------- |
| `GET`   | `/health`                     | –      | Health check                             |
| `GET`   | `/v1/businesses/:slug`        | –      | Public business page, services and hours |
| `GET`   | `/v1/businesses/:id/slots`    | –      | Free slots (`?service_id=&date=`)        |
| `GET`   | `/v1/businesses/:id/metrics`  | Owner  | Dashboard metrics                        |
| `POST`  | `/v1/appointments`            | Bearer | Books a slot (`409` when taken)          |
| `GET`   | `/v1/appointments/me`         | Bearer | The caller's appointments                |
| `PATCH` | `/v1/appointments/:id/cancel` | Bearer | Cancels one of the caller's appointments |

`Bearer` is the Supabase Auth access token. On Vercel, create a project with root directory `apps/api` (the `nestjs` preset is set in `vercel.json`) and the variables `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and, optionally, `CORS_ORIGINS`.

## Stack

| Layer    | Technologies                                                                                    |
| -------- | ----------------------------------------------------------------------------------------------- |
| Web      | React 19, Vite, TypeScript, React Router 7, TanStack Query 5, React Hook Form + Zod, Tailwind 4 |
| Admin    | Angular 22 (standalone, zoneless, Signals, `resource()`), Reactive Forms, Angular Material 3    |
| Shared   | Types generated from Supabase, Zod schemas, `date-fns` + `@date-fns/tz`                         |
| Back-end | Supabase: Postgres, Auth, Storage, Realtime, RLS, SQL RPCs; NestJS REST API with Swagger        |
| Quality  | ESLint (flat config), Prettier, Vitest, Testing Library, Playwright, GitHub Actions             |
| Delivery | pnpm workspaces, Turborepo, Vercel                                                              |

## Structure

```text
apps/
  web/                 React: features/{business,booking,auth,appointments,profile}, core/, shared/ui, e2e/
  admin/               Angular: features/{agenda,services,schedule,dashboard,business,...}, core/, shared/
  api/                 NestJS: businesses, appointments, auth guard, Swagger
packages/
  shared/              DB types, Zod schemas, date and slug utilities
supabase/
  migrations/          tables, RLS, RPCs, realtime, business profile + Storage
  seed.sql             demo data (Barbearia Demo)
  reset.sql            wipes the data, keeping the demo users
docs/screenshots/      images used in this README
.github/workflows/     CI
```

## Getting started

Requirements: Node 22+, pnpm 10 and a Supabase project (the Free plan is enough).

```bash
pnpm install
```

**Database:** in the Supabase SQL Editor, run the files in `supabase/migrations` in order. For demo data, create the users `dono@agendei.dev` and `cliente@agendei.dev` in Authentication → Users and run `supabase/seed.sql`.

**Environment variables:** copy the `.env.example` files and fill in the project URL and publishable key (Project Settings → API Keys).

```bash
cp apps/web/.env.example apps/web/.env.local
```

```bash
cp apps/admin/.env.example apps/admin/.env.local
```

```bash
cp apps/api/.env.example apps/api/.env
```

On the admin, `WEB_URL` is optional: when set to the customer app URL, it enables the "Ver página" (view page) button in the header.

**Commands** (from the root):

| Command         | What it does                                                  |
| --------------- | ------------------------------------------------------------- |
| `pnpm dev`      | web `:5173`, admin `:4200` and API `:3000` (Swagger `/docs`)  |
| `pnpm test`     | unit tests (Vitest) for all packages                          |
| `pnpm test:e2e` | web e2e tests (Playwright) against a mocked Supabase          |
| `pnpm check`    | formatting, lint, types, tests and build (the same as CI)     |
| `pnpm db:types` | regenerates the database types (`SUPABASE_DB_URL=<postgres>`) |

## Quality

- **Unit:** booking schema, time-zone conversions (including day rollover), slug, formatting, open-redirect protection and the confirmation form with Testing Library.
- **E2E:** full booking flow with magic-link login, slot conflict, cancellation and protected routes. Supabase is mocked by an in-memory database (`apps/web/e2e/fixtures`), so the suite is deterministic and runs in CI without secrets. The browser runs in a different time zone to prove that times follow the business's.
- **CI:** two parallel GitHub Actions jobs on every push and pull request.

## Learnings

- **React vs Angular side by side:** `useState`/Context vs Signals/services, `useQuery` vs `resource()`, loaders vs guards, React Hook Form + Zod vs Reactive Forms. The concepts are the same; what changes is the ergonomics and where state lives.
- **The database as the source of truth:** constraints and RLS remove a whole class of concurrency and permission bugs that would be hard to cover in the front-end alone.
- **Time zones are a business rule:** "today" and "09:00" depend on the business time zone, not the browser's; this needed dedicated tests.
- **RLS fails silently:** a blocked `UPDATE` returns 0 rows instead of an error; the code must check the result.
- **Tree-shaking isn't automatic:** a Zod schema in the shared package bloated the admin bundle by 430 KB until the package declared `"sideEffects": false`.
- **Test tools have limits:** Playwright's fake clock breaks `Date` subclasses (such as `TZDate`); the tests were made relative to the real date.
- **Turborepo strict mode:** undeclared environment variables don't reach tasks, which required `env`/`passThroughEnv` for Playwright in CI.
- **Theming Material 3:** design tokens (`mat.theme`, `*-overrides`) and `light-dark()` made it possible to match the Tailwind identity of the web app without fighting the component styles.
