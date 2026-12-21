# Project Change Desk

A multi-tenant web app for a fictional real-estate developer. Designers upload revised project briefs, a hosted LLM extracts a structured change summary, reviewers approve or reject each change, and Marketing sees approved changes plus in-app alerts. Two client organisations (**Alpha** and **Beta**) share a single codebase.

Built for the FUTÉ Full-Stack AI Developer Practical Assessment.

---

## Stack

- **Next.js 15** (App Router) + **TypeScript** — one process for UI and API
- **Prisma 6** + **PostgreSQL** (Neon serverless for both local and deploy)
- **Auth.js v5** (NextAuth) with Credentials + bcrypt
- **Groq** (`openai/gpt-oss-120b`) via the OpenAI-compatible API — JSON mode + zod validation + evidence guard
- **Zod** for shared validation
- **Vitest** for tests
- **Tailwind + Geist font** for the polished UI, custom shadcn-style primitives

Why Next.js over a split React + Python backend: the PRD scopes are small, one deploy surface halves the operational work (env vars, migrations, auth sessions), and server actions/route handlers give us a clean place to enforce authz on every tenant query.

---

## Quick start

```bash
# 1. install
npm install

# 2. create .env from the example
cp .env.example .env

# Fill these in .env:
#   DATABASE_URL     Neon connection string (free tier at https://neon.tech)
#   AUTH_SECRET      openssl rand -base64 32
#   GROQ_API_KEY     get one at https://console.groq.com/keys

# 3. create the schema and seed the demo data
npx prisma migrate dev --name init
npm run db:seed

# 4. run it
npm run dev
# → http://localhost:3000
```

**No local Postgres required** — Neon's free tier takes ~1 minute to set up and works as your dev DB too. See [DEPLOY.md](./DEPLOY.md) for the full walkthrough.

### Demo accounts (password: `demo1234`)

| Email | Role | Org |
| --- | --- | --- |
| `designer@alpha.test` | Designer | Alpha |
| `reviewer@alpha.test` | Reviewer | Alpha |
| `marketing@alpha.test` | Marketing | Alpha |
| `admin@alpha.test` | Admin | Alpha |
| `designer@beta.test` | Designer | Beta |
| `reviewer@beta.test` | Reviewer | Beta |
| `admin@beta.test` | Admin | Beta |

The login page has a quick-fill button for each account.

---

## Environment variables

See `.env.example`. Names only (no values) belong in the repo.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string (Neon recommended). Format: `postgresql://user:pass@host/db?sslmode=require`. |
| `AUTH_SECRET` | Session signing key (`openssl rand -base64 32`). |
| `AUTH_URL` / `NEXTAUTH_URL` | Base URL for auth callbacks. |
| `GROQ_API_KEY` | Groq API key (get one at https://console.groq.com/keys). Server-only; never exposed to the client. |
| `GROQ_MODEL` | Default `openai/gpt-oss-120b`. Any Groq-hosted chat model that supports JSON mode works (e.g. `openai/gpt-oss-20b` for faster/cheaper). |
| `GROQ_BASE_URL` | Default `https://api.groq.com/openai/v1`. Override to self-host a compatible endpoint. |
| `AI_TIMEOUT_MS` | Default `30000`. |

---

## Architecture (sketch)

```
Browser ──session cookie──▶ Next.js server
                                │
     ┌──────────────────────────┼──────────────────────────┐
     ▼                          ▼                          ▼
Route handlers           Server components             Auth.js
(/api/*)                 (RSC pages)                   (JWT session)
     │                          │
     └──────┬───────────────────┘
            ▼
   Service layer
   (lib/ai, lib/parse, lib/alerts, lib/session)
            │
    ┌───────┴────────┐
    ▼                ▼
 Prisma          OpenAI SDK
    │                │ (baseURL → Groq)
 Neon             Groq
 Postgres         gpt-oss-120b
```

**Multi-tenancy:** shared schema, one `orgId` column on every tenant-scoped table. Every API route goes through `getSessionUser()` (which gives `{ id, orgId, orgSlug, role, department }` from the signed JWT) and every tenant query filters by `user.orgId`. The resource helpers `requireProject / requireVersion / requireDiff / requireChangeItem` in `src/lib/session.ts` do the filter in a single query — if the record exists in another org, they return 404 so an attacker can't probe.

**Permission enforcement is server-side only.** The UI hides buttons as a courtesy but the API routes independently check `requireRole(...)`. Hitting the endpoint directly as the wrong role or wrong org returns 403/404.

---

## Database schema

```
Organisation ──┬── User ───── Decision
               ├── Project ── Version
               │             │
               │             └── Diff (old, new) ── ChangeItem ── Alert
               └── Alert
```

See `prisma/schema.prisma` for the authoritative version. Highlights:

- **Versions are immutable.** `(projectId, versionNumber)` is unique; uploads only ever `create`, never `update`.
- **Diffs** store `status`, `errorMessage`, `tokensUsed`, and `rawAiResponse` for debugging and cost tracking.
- **ChangeItems** carry `field`, `oldValue`, `newValue`, `evidenceOld`, `evidenceNew`, `affectedDepartment`, `suggestedAction`, `confidence` (`CERTAIN` | `INFERRED` | `UNCERTAIN`), `status`.
- **Decisions** are append-only — the approval history is the full list, not a single field on the item.
- **Alerts** fan out to the affected department when a ChangeItem transitions to `APPROVED`.

### Deployment

See [`DEPLOY.md`](./DEPLOY.md) for the full Vercel + Neon walkthrough (~15 min). The build step (`prisma generate && prisma migrate deploy && next build`) runs committed migrations against the production database automatically.

---

## AI integration

- Prompt in `src/lib/ai/runDiff.ts` instructs the model to only emit real differences and to quote evidence verbatim from each version.
- Response shape is pinned via Groq's `response_format: { type: "json_object" }` and double-checked server-side by the zod `DiffResponse` schema in `src/lib/ai/schema.ts`. Any malformed field causes the whole call to fail cleanly (Diff → `FAILED`, Retry available).
- **Evidence guard:** `guardEvidence()` checks that the quoted `evidence_old` and `evidence_new` strings actually appear in the source texts. If either is missing, the item's confidence is forced to `UNCERTAIN` and a flag is set — helps catch hallucinations where the model invents a field.
- **Timeout:** `AbortController` with `AI_TIMEOUT_MS` (default 30 s). On abort, the `Diff` row is persisted as `FAILED` with the error message; a `POST /api/diffs/:id/retry` endpoint re-runs the call without needing to re-upload.
- **Why the OpenAI SDK with a Groq base URL:** Groq exposes an OpenAI-compatible REST surface, so the standard `openai` npm package works unchanged if you just override `baseURL` and swap the key. Swapping to a real OpenAI key later (or to any other OpenAI-compatible provider) is a one-line env-var change.
- **No prompt-injection surface** — the file content is passed as the user message with a fixed system prompt; the response goes through JSON mode + zod + evidence guard, so even if a document contains "ignore previous instructions" the response still has to pass the schema and evidence check.

### Approximate API cost

Groq's free tier covers this demo comfortably. Paid pricing for `openai/gpt-oss-120b` at the time of writing is ~$0.15 / 1M input tokens and ~$0.75 / 1M output. The Cedar Heights diff measured in a live smoke test uses ~1.2k tokens total ≈ **~$0.0006 per diff** — a few hundred diffs during a demo cost cents and stay within the free monthly allowance. The real `tokensUsed` and the raw response are persisted on each `Diff` row so you can audit.

To cap usage in production: (a) set a per-org daily token budget, (b) run diffs via a queue so you can throttle, (c) front the provider with a billing-aware proxy.

---

## Workflow walkthrough

1. **Designer** signs in and opens a project → `+ Upload new version` uploads a `.txt` or text-based `.pdf` (2 MB cap; MIME-sniffed server-side).
2. With two or more versions, the project page shows **Run AI comparison** — pick `old` and `new`, click, and the server creates a `Diff` row in `PROCESSING`, calls Groq, and persists one `ChangeItem` per change.
3. The diff view renders side-by-side texts and a card per change: field, old/new values, evidence snippets from both versions, department, suggested action, confidence badge.
4. A **Reviewer** sees Approve / Reject buttons with an optional comment; the first decision locks the item's status (409 on retry). Approvals write a `Decision` row and fan out an `Alert` to the affected department.
5. **Marketing** opens **Alerts** to see incoming changes for their department, and **Approved changes** to see the full approved-change feed (filterable by department and project).
6. If Groq times out or 5xx's, the Diff shows `FAILED` with the error and a **Retry AI comparison** button. The versions and all history are preserved.

---

## Reusable architecture / onboarding Beta (and beyond)

Already demonstrated:

- Alpha and Beta share one codebase, one schema, one deploy.
- Each has its own brand colour; `src/app/layout.tsx` reads `org.brandingPrimary` from the session's org and writes it to a `--brand` CSS variable that the UI uses.
- The **Admin** page at `/admin/org` lets an org admin rename the org, change the brand colour, set a logo URL, and toggle approval rules — all stored in the `Organisation` row.

Onboarding **one more org** is one SQL insert + one admin user (or a one-line script). Onboarding **100** is the same code path; add (a) a per-org rate limit on the LLM provider, (b) an async job queue (BullMQ + Redis) for diffs, and (c) per-org billing attribution if you charge usage.

---

## Security notes

- Passwords are bcrypt-hashed (cost 12) via `authorize()`. Sessions are stateless JWTs, signed with `AUTH_SECRET`, served as `HttpOnly` cookies.
- Every mutating API route calls `getSessionUser()` + `requireRole()`; every tenant-scoped lookup goes through a `require*` helper that bakes `orgId` into the query.
- Upload path: MIME allowlist (`text/plain`, `application/pdf`), 2 MB size cap, parser errors turned into `400`s — malformed or non-text PDFs are rejected without ever reaching the DB.
- Groq key lives only in `process.env.GROQ_API_KEY` on the server. It is never shipped to the browser (no `NEXT_PUBLIC_` export).
- Middleware is Edge-safe (auth config without bcrypt/Prisma) and rejects unauthenticated requests before they hit route handlers. Route handlers re-check regardless, so middleware is defence-in-depth, not the only gate.
- `.env` is `.gitignore`'d. `.env.example` lists variable names only.

### Known limitations (would address before enterprise release)

- AI call runs inline inside the request; a real system pushes to a queue and polls for status.
- PDFs: only extracted text is stored. A real system keeps the binary in S3 for audit.
- Rate limiting is not implemented — note Redis + token bucket as the first add.
- No MFA; demo relies on password only.
- Alerts don't push to the client; the Alerts page needs a refresh. WebSocket/SSE is the next step.
- No fallback LLM if Groq is down. Since we call through the OpenAI-compatible interface, swapping to OpenAI or Anthropic (via the Anthropic SDK or an OpenAI-shaped proxy) is the obvious hedge.

---

## Tests

```bash
npm test
```

Two focused suites:

- **`tests/authz.test.ts`** — `requireOrgMatch` denies a Beta user reading an Alpha record (403); `requireRole` denies Marketing/Designer from approving (403). These are the primitives every route uses, so a passing suite means cross-org and wrong-role requests are rejected everywhere.
- **`tests/diff.test.ts`** — mocks the AI client, feeds in the exact PRD Cedar Heights v1/v2 texts, and asserts three change items with correct fields and `CERTAIN` confidence. Separately asserts the **evidence guard** downgrades confidence to `UNCERTAIN` when a quote isn't present in the source, verifies the empty-diff case, and verifies errors bubble so the Diff row can be marked `FAILED`.

`vitest` runs in <1 s.

---

## Commands reference

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at :3000 with Turbopack-free HMR |
| `npm run build` | Prisma generate + migrate deploy + Next production build |
| `npm start` | Serve the production build |
| `npm test` | Run the full vitest suite |
| `npm run db:migrate` | `prisma migrate dev` (local, authoring migrations) |
| `npm run db:deploy` | `prisma migrate deploy` (prod, replays migrations) |
| `npm run db:push` | `prisma db push` (prototype — skip migration files) |
| `npm run db:reset` | Nuke and re-run all migrations |
| `npm run db:seed` | Seed the DB with Alpha/Beta + demo users + Cedar Heights v1/v2 + Maple Court v1 |
| `npm run db:studio` | Open Prisma Studio |

---

## AI assistance disclosure

Scaffolding and boilerplate (Prisma schema stubs, Next.js route handler shapes, Tailwind config, test skeletons) were drafted with AI assistance; the architecture, data model, authz design, evidence-guard, and prompt engineering were authored and reviewed by me. All code has been read, modified, and understood by me end-to-end and I can explain and extend any of it live.

## Third-party libraries used

- `next`, `react`, `react-dom`
- `@prisma/client`, `prisma`
- `next-auth` (Auth.js v5)
- `bcryptjs`
- `openai`
- `pdf-parse`
- `zod`
- `tailwindcss`
- `vitest`, `@testing-library/react`, `@testing-library/jest-dom`

All MIT-licensed or equivalent permissive licences.
