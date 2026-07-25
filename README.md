# LeadDesk Mini

## Overview

LeadDesk Mini is a lead-capture app with a public landing page and an
authenticated admin dashboard. Built for the Digital Heroes Full Stack
Development task.

## Live URLs

- **Landing page:** https://digital-heroes-eta-flax.vercel.app
- **Admin dashboard:** https://digital-heroes-eta-flax.vercel.app/admin
- **GitHub repo:** https://github.com/BEASTXCHAITANYA/Digital-Heroes.git

## Tech Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [Drizzle ORM](https://orm.drizzle.team)
- [Neon](https://neon.tech) (serverless Postgres)
- [NextAuth v5](https://authjs.dev) (Google OAuth)
- [Framer Motion](https://www.framer.com/motion/)

## Setup Instructions

1. **Clone and install dependencies**

   ```bash
   git clone <repo-url>
   cd leaddesk-mini
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

   ```bash
   # Postgres connection string (Neon)
   DATABASE_URL=

   # NextAuth session secret — generate with `npx auth secret`
   AUTH_SECRET=

   # Google OAuth credentials (Google Cloud Console)
   AUTH_GOOGLE_ID=
   AUTH_GOOGLE_SECRET=

   # Comma-separated list of emails allowed to access /admin
   ADMIN_EMAILS=
   ```

   Generate `AUTH_SECRET`:

   ```bash
   npx auth secret
   ```

3. **Push the schema to the database**

   ```bash
   npx drizzle-kit push
   ```

4. **Run the dev server**

   ```bash
   npm run dev
   ```

   The app runs at [http://localhost:3000](http://localhost:3000).

## Data Model

A single `leads` table (`db/schema.ts`) backs the whole app:

| Column        | Type      | Notes                                      |
| ------------- | --------- | ------------------------------------------- |
| `id`          | uuid      | Primary key, defaults to a random UUID      |
| `name`        | text      | Required                                    |
| `email`       | text      | Required                                    |
| `budgetRange` | text      | Required — one of `<5k`, `5k-20k`, `20k+`   |
| `message`     | text      | Required                                    |
| `status`      | text      | Required, defaults to `New`                 |
| `createdAt`   | timestamp | Required, defaults to the insert time       |

`budgetRange` and `status` are stored as plain `text` rather than Postgres
enums or foreign keys to lookup tables, with the allowed values enforced at
the application layer (Zod schemas, `LEAD_STATUSES` constant). At this scope
— one entity, no relations, a handful of fixed values — a single flat table
is simpler to reason about and query than a normalized schema, with no joins
required anywhere in the app.

## API Contract

### `POST /api/leads`

Public endpoint used by the landing page form.

**Request body**

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "budgetRange": "5k-20k",
  "message": "We need a lead capture solution for our team."
}
```

**Validation** (Zod)

- `name` — string, min 2 characters
- `email` — string, valid email format
- `budgetRange` — one of `<5k`, `5k-20k`, `20k+`
- `message` — string, min 10 characters

**Responses**

- `201` — lead created; returns the inserted row (including `id`, `status: "New"`, `createdAt`)
- `400` — validation failed; returns field-level errors, e.g.:
  ```json
  { "error": { "fieldErrors": { "email": ["Enter a valid email address"] } } }
  ```
- `500` — unexpected server/DB error; returns a generic message (no internal details leaked)

### `PATCH /api/leads/[id]`

Used by the admin dashboard to update a lead's status. Requires an
authenticated admin session.

**Request body**

```json
{ "status": "Contacted" }
```

**Validation**

- `status` — must be exactly one of `New`, `Contacted`, `Closed`

**Responses**

- `200` — status updated; returns the updated row
- `401` — no session (not signed in)
- `400` — invalid or missing `status`
- `404` — no lead matches the given `id`
- `500` — unexpected server/DB error; returns a generic message

## Auth Approach

Admin access uses Google OAuth via NextAuth v5, with JWT-based sessions (no
database session storage). Instead of a shared admin username/password,
access is controlled by an email allowlist: the `signIn` callback in
`auth.ts` only allows the sign-in to complete if the authenticating Google
account's email appears in `ADMIN_EMAILS` (a comma-separated env var, matched
case-insensitively), falling back to a single `ADMIN_EMAIL` for backward
compatibility. Anyone outside that list can start the Google OAuth flow but
is denied at the callback — there is no separate "admin" user table.

Since there's no traditional username/password to hand over for review, a
second Google account was created and added to the allowlist specifically
for reviewers. Reviewer credentials are included in the submission (not
committed to this public repo) — see the accompanying Drive submission / DM
for the email and password.

- **Email:** leaddeskreviewer@gmail.com

This keeps real admin access scoped to actual owners of the project while
still letting a reviewer sign in and click through the admin dashboard
themselves.

## Design Decisions

### Why Drizzle ORM over Prisma

Prisma requires a separate schema DSL, a code-generation step, and a query
engine binary that adds friction in serverless/edge-adjacent deployments —
non-trivial overhead for a project with exactly one table and no relations.
Drizzle's schema is just TypeScript (`db/schema.ts`), which doubles as the
single source of truth for both the database DDL (via `drizzle-kit
generate`/`push`) and the inferred types used throughout the app (the `Lead`
type, `LEAD_STATUSES`), with no codegen step and a thin query builder that
stays close to raw SQL. It also pairs naturally with the `postgres-js`
driver talking directly to Neon over a pooled connection string, which is
all this project needs. For a schema this simple, Prisma's relational query
engine and migration tooling would be solving problems this app doesn't have;
Drizzle's minimalism matches the actual complexity of the domain.

### Why Google OAuth + an email allowlist over a hardcoded username/password

A shared admin username/password has to live somewhere (an env var, or a
hashed row in a `users` table that doesn't otherwise exist in this app), has
to be distributed out-of-band to whoever needs access, and revoking access
for one person means rotating the password for everyone who has it. It also
means owning password hashing, storage, and reset flows for what is
effectively a handful of admins — real problems, solved badly at small
scale. Google OAuth hands all of that (password storage, hashing, reset,
2FA) to Google, and the `signIn` callback's email allowlist does per-person,
revocable access control without a `users` table at all: adding or removing
an admin is a one-line env var change, not a shared secret rotation. For a
small, fixed set of trusted internal admins, this is strictly less code and
less to get wrong than rolling credentials.

### Why a single flat `leads` table over a normalized schema

The domain here is genuinely flat: a lead is a name, email, budget range,
message, status, and a timestamp — there's no second entity it needs to
reference (no separate `companies`, `users`, or `notes` tables), and
`budgetRange`/`status` are small, closed sets of values that don't warrant
their own lookup tables. Normalizing `status` into a `lead_statuses` table
with a foreign key, for example, would add a join to every query in exchange
for enforcing a set of three values that's unlikely to grow — enforcing it
at the Zod/validation layer instead (`LEAD_STATUSES` in `db/schema.ts`) gets
the same guarantee with none of the join overhead. If the product grows to
include things like per-lead activity notes or multiple team members
assigned to a lead, that's the point where normalization starts earning its
complexity; at this scope it would just be indirection.

## What I'd Change With More Time

- **No rate limiting on `POST /api/leads`** — it's a public, unauthenticated
  endpoint, so nothing currently stops it from being spammed.
- **No pagination on the admin leads list** — it fetches and renders every
  row in one query. Fine at current volume, won't scale if the table grows
  large.
- **No email/notification on new lead submission** — admins only find out
  about a new lead by opening the dashboard; there's no alerting.

## AI Tools Disclosure

AI tools (Claude, via Cursor) were used throughout development as a
pair-programming aid: generating initial implementations from specific,
scoped prompts (schema definitions, API routes, auth setup, admin UI),
which I then reviewed, tested against real data, and iterated on — for
example, catching and fixing an env-variable naming mismatch during Google
OAuth debugging, and choosing to route reviewer access through a second
allowlisted account rather than a shared password after evaluating a few
alternatives. Design decisions (data model shape, auth strategy, which
libraries to use) were made deliberately rather than accepted as generated;
the reasoning for each is documented above.
