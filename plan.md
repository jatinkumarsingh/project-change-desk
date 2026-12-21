# Project Change Desk — Implementation Plan

> Multi-tenant web app for a fictional real-estate developer. Designers upload revised project briefs, OpenAI extracts structured changes, reviewers approve/reject, and Marketing sees approved changes + alerts.
> Two independent client orgs (Alpha, Beta) share one codebase.

---

## 1. Scope recap (from the PRD)

### Functional
- Two orgs: **Alpha** and **Beta**, each with projects and users.
- Roles: **Designer** (upload), **Reviewer** (approve/reject), **Marketing** (view approved changes + alerts).
- Seeded accounts: Alpha Designer, Alpha Reviewer, Alpha Marketing, Beta Reviewer.
- Upload TXT or text-based PDF; store original content, version #, uploader, timestamp. **Never overwrite** previous versions.
- OpenAI returns a **structured change summary** per diff: `old_value`, `new_value`, `evidence_v1`, `evidence_v2`, `affected_department`, `suggested_action`, `confidence` (certain / inferred / uncertain).
- Pending-review screen: approve / reject with comment; decision history persisted.
- Only approved changes appear in the approved-change feed (visible to Marketing).
- In-app alerts generated for affected departments on approval.

### Non-functional
- **Server-side permission enforcement** (not just UI gating).
- Graceful handling of invalid files, missing data, AI timeouts; pending state preserved + retry.
- Secrets in environment variables only (never in repo or browser code).
- Config-driven onboarding of new orgs (no code copy).
- At least one automated test for access control, one for workflow/AI parsing.
- Cloud deployment.

### Out of scope (explicit per PRD)
- Production-grade BIM/CAD comparison.
- External email / WhatsApp notifications.
- Elaborate visual design (clean & usable is enough).

---

## 2. Tech stack choice

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | Single codebase for UI + API routes; built-in SSR; one deploy target. Satisfies "React or Next.js". |
| Styling | **Tailwind CSS + shadcn/ui** | Clean, consistent primitives; fast to build; supports per-org theming via CSS variables. |
| Database | **PostgreSQL** (via Neon / Supabase) | PRD prefers Postgres; Neon has a generous free tier. |
| ORM / Migrations | **Prisma** | Type-safe queries + migrations + seed script in one tool. |
| Auth | **Auth.js (NextAuth v5)** with Credentials provider + bcrypt | Secure session cookies, simple to seed demo accounts, no third-party dependency. |
| AI | **OpenAI SDK** (`gpt-4o-mini`) with **Structured Outputs** (JSON Schema via zod) | Schema-enforced JSON means no fragile parsing; cheap model keeps demo cost low. |
| PDF parsing | **`pdf-parse`** (text-based PDFs only) | PRD explicitly scopes to TXT + text-based PDF. |
| Validation | **Zod** | Shared schemas between API, forms, and AI structured outputs. |
| Testing | **Vitest** + **React Testing Library** + **Supertest-style route tests** | Fast; works natively with Vite/Next. |
| Deployment | **Vercel** (app) + **Neon** (Postgres) | One-click deploys, free tier, Vercel manages env vars + preview URLs. |
| Observability | Vercel logs + structured `console.log` in API routes | Enough for demo; note Sentry as a future step. |

**Note on alternatives considered:** A split Python/FastAPI backend was considered but rejected — a single Next.js app halves the deploy surface and env-var setup, which matters more than language preference for a 6-hour build. We can still swap to FastAPI later if Python ecosystem (e.g., LangChain) becomes necessary.

---

## 3. Architecture overview

```
┌─────────────────────────────────────────────────────┐
│  Browser (Next.js client components)                │
│  - Login, Dashboard, Upload, Diff view, Approvals   │
└─────────────────────┬───────────────────────────────┘
                      │ fetch (session cookie)
                      ▼
┌─────────────────────────────────────────────────────┐
│  Next.js server (App Router)                        │
│  ┌───────────────┐  ┌──────────────┐  ┌──────────┐  │
│  │ Route handlers│  │ Server       │  │ Auth.js  │  │
│  │ /api/*        │  │ actions      │  │ session  │  │
│  └───────┬───────┘  └──────┬───────┘  └────┬─────┘  │
│          │                 │               │        │
│          ▼                 ▼               ▼        │
│  ┌──────────────────────────────────────────────┐   │
│  │ Service layer (orgs, projects, versions,     │   │
│  │ diffs, approvals, alerts, ai-client)         │   │
│  └───────────┬────────────────────┬─────────────┘   │
│              │                    │                 │
│              ▼                    ▼                 │
│       ┌────────────┐       ┌──────────────┐         │
│       │ Prisma ORM │       │ OpenAI SDK   │         │
│       └─────┬──────┘       └──────┬───────┘         │
└─────────────┼─────────────────────┼─────────────────┘
              ▼                     ▼
      ┌─────────────┐        ┌─────────────┐
      │ Postgres    │        │ OpenAI API  │
      │ (Neon)      │        │ gpt-4o-mini │
      └─────────────┘        └─────────────┘
```

**Request path for an authenticated action:**
1. Browser sends request with HTTP-only session cookie.
2. Middleware/route handler calls `auth()` → gets `{ userId, orgId, role }`.
3. Service layer queries Prisma with `orgId` **always** included in `where` clause.
4. Response returned; UI updates.

**Key rule:** every DB query that touches tenant data goes through a helper `withOrgScope(session, model, where)` that injects `orgId`. We do **not** rely on the client sending the orgId.

---

## 4. Data model

```prisma
model Organisation {
  id                 String   @id @default(cuid())
  slug               String   @unique            // "alpha" | "beta"
  name               String                       // "Alpha Realty"
  // Config bundle — satisfies "simple configuration for org name/branding/approval settings"
  brandingPrimary    String   @default("#0f766e") // hex for theme accent
  brandingLogoUrl    String?
  requireReviewer    Boolean  @default(true)
  minReviewers       Int      @default(1)
  createdAt          DateTime @default(now())

  users              User[]
  projects           Project[]
  alerts             Alert[]
}

model User {
  id             String       @id @default(cuid())
  email          String       @unique
  passwordHash   String
  name           String
  role           Role         // DESIGNER | REVIEWER | MARKETING | ADMIN
  orgId          String
  org            Organisation @relation(fields: [orgId], references: [id])
  createdAt      DateTime     @default(now())

  uploads        Version[]    @relation("UploadedBy")
  decisions      Decision[]
}

enum Role {
  DESIGNER
  REVIEWER
  MARKETING
  ADMIN
}

model Project {
  id         String   @id @default(cuid())
  orgId      String
  org        Organisation @relation(fields: [orgId], references: [id])
  name       String
  createdAt  DateTime @default(now())
  versions   Version[]
  @@index([orgId])
}

model Version {
  id            String   @id @default(cuid())
  projectId     String
  project       Project  @relation(fields: [projectId], references: [id])
  versionNumber Int                            // monotonically increasing per project
  filename      String
  mimeType      String
  content       String   @db.Text              // full text content; immutable
  uploadedById  String
  uploadedBy    User     @relation("UploadedBy", fields: [uploadedById], references: [id])
  createdAt     DateTime @default(now())

  diffsAsOld    Diff[]   @relation("OldVersion")
  diffsAsNew    Diff[]   @relation("NewVersion")

  @@unique([projectId, versionNumber])
  @@index([projectId])
}

// A "Diff" is one comparison run (v1 → v2). It has many ChangeItems.
model Diff {
  id            String      @id @default(cuid())
  projectId     String
  oldVersionId  String
  newVersionId  String
  oldVersion    Version     @relation("OldVersion", fields: [oldVersionId], references: [id])
  newVersion    Version     @relation("NewVersion", fields: [newVersionId], references: [id])
  status        DiffStatus  @default(PENDING)   // PENDING | PROCESSING | COMPLETE | FAILED
  errorMessage  String?
  rawAiResponse Json?                           // store the OpenAI payload for debugging
  tokensUsed    Int?
  createdAt     DateTime    @default(now())
  completedAt   DateTime?

  items         ChangeItem[]
  @@index([projectId, status])
}

enum DiffStatus {
  PENDING
  PROCESSING
  COMPLETE
  FAILED
}

// Each individual change the AI found between v1 and v2.
model ChangeItem {
  id                 String           @id @default(cuid())
  diffId             String
  diff               Diff             @relation(fields: [diffId], references: [id])
  field              String                                        // e.g. "entrance_facade"
  oldValue           String
  newValue           String
  evidenceOld        String                                        // quoted snippet from v1
  evidenceNew        String                                        // quoted snippet from v2
  affectedDepartment Department
  suggestedAction    String
  confidence         Confidence                                    // CERTAIN | INFERRED | UNCERTAIN
  status             ChangeItemStatus @default(PENDING)            // PENDING | APPROVED | REJECTED
  createdAt          DateTime         @default(now())

  decisions          Decision[]
  @@index([diffId, status])
}

enum Department {
  MARKETING
  SALES
  OPERATIONS
  DESIGN
  OTHER
}

enum Confidence {
  CERTAIN
  INFERRED
  UNCERTAIN
}

enum ChangeItemStatus {
  PENDING
  APPROVED
  REJECTED
}

// Immutable audit trail of approval/rejection events.
model Decision {
  id            String   @id @default(cuid())
  changeItemId  String
  changeItem    ChangeItem @relation(fields: [changeItemId], references: [id])
  reviewerId    String
  reviewer      User       @relation(fields: [reviewerId], references: [id])
  decision      ChangeItemStatus                                  // APPROVED | REJECTED
  comment       String?
  createdAt     DateTime @default(now())

  @@index([changeItemId])
}

// In-app alert fan-out on approval.
model Alert {
  id             String   @id @default(cuid())
  orgId          String
  org            Organisation @relation(fields: [orgId], references: [id])
  department     Department
  changeItemId   String
  message        String
  createdAt      DateTime @default(now())
  readByUserIds  String[] @default([])         // simple read-tracking

  @@index([orgId, department])
}
```

**Multi-tenancy strategy:** shared schema with `orgId` on every tenant-scoped table + a service helper that enforces the filter. This beats one-schema-per-tenant on operational simplicity for 2–100 orgs.

---

## 5. Permissions matrix

| Action | Designer | Reviewer | Marketing | Admin |
|---|---|---|---|---|
| View own-org projects | ✅ | ✅ | ✅ | ✅ |
| Upload new version | ✅ | ❌ | ❌ | ✅ |
| Trigger AI diff | ✅ | ✅ | ❌ | ✅ |
| View pending diff | ✅ | ✅ | ❌ | ✅ |
| Approve / reject change item | ❌ | ✅ | ❌ | ✅ |
| View approved-change feed | ✅ | ✅ | ✅ | ✅ |
| View alerts for own department | ❌ | ❌ | ✅ (MARKETING) | ✅ |
| Access any other org | ❌ | ❌ | ❌ | ❌ |

Enforcement lives in `lib/authz.ts` as `requireRole(session, [...])` and `requireOrgMatch(session, record.orgId)`, called at the top of every route handler and server action.

---

## 6. OpenAI integration

### Prompt shape
System prompt: "You are a document-change analyst for a real-estate developer. Compare the two versions of a project brief and return a JSON array of changes. For each change, quote the exact evidence from both versions. If a change is implied but not stated, mark confidence as INFERRED or UNCERTAIN. Do not invent facts."

User message: `--- VERSION 1 ---\n{v1}\n--- VERSION 2 ---\n{v2}`

### Structured output (zod → JSON Schema)
```ts
const ChangeItemSchema = z.object({
  field: z.string(),
  old_value: z.string(),
  new_value: z.string(),
  evidence_old: z.string(),
  evidence_new: z.string(),
  affected_department: z.enum(["MARKETING","SALES","OPERATIONS","DESIGN","OTHER"]),
  suggested_action: z.string(),
  confidence: z.enum(["CERTAIN","INFERRED","UNCERTAIN"]),
});
const ResponseSchema = z.object({ changes: z.array(ChangeItemSchema) });
```
Passed to OpenAI as `response_format: { type: "json_schema", json_schema: { ... strict: true } }`. Guarantees shape; we validate again server-side.

### Guardrails against hallucination
1. **Evidence required** — any change whose `evidence_old` or `evidence_new` does not appear verbatim in the source text is **auto-downgraded to UNCERTAIN** and flagged in the UI with an orange badge.
2. **Empty-change OK** — if the two texts are identical, the model returns `{ changes: [] }` and we render "No changes detected."
3. **The UI always shows evidence snippets.** Reviewers can see what the AI based its claim on before approving.

### Reliability
- 30-second client-side timeout to OpenAI; if it trips, the `Diff` row is marked `FAILED` with `errorMessage`, and the pending-review screen shows a **Retry** button.
- Retry re-runs the AI call without re-uploading either version.
- `tokensUsed` and `rawAiResponse` stored for debugging + cost tracking.

### Cost estimate
`gpt-4o-mini`: ~$0.15 / 1M input tokens, ~$0.60 / 1M output. Each diff of two one-page briefs ≈ 1k in / 1k out ≈ **$0.0008 per diff**. Negligible for demo.

---

## 7. Pages & routes

### UI pages (App Router)
| Path | Who | Purpose |
|---|---|---|
| `/login` | public | Email + password; demo-account quick-fill buttons for seeded users. |
| `/` | any auth | Redirect to `/dashboard`. |
| `/dashboard` | any auth | Org-scoped project list, pending-review count, unread alerts. |
| `/projects/[id]` | any auth | Project detail: version history, latest approved state, diff list. |
| `/projects/[id]/upload` | Designer | Upload v2 (or vN+1). |
| `/projects/[id]/diffs/[diffId]` | Designer, Reviewer | Side-by-side version text + per-change cards with Approve/Reject (Reviewer only). |
| `/approved` | any auth | Approved-change feed, filterable by project + department. |
| `/alerts` | Marketing | Unread in-app alerts, mark-read. |
| `/admin/org` | Admin | Edit org name, primary colour, logo URL, approval policy. |

### API routes (`/api/*`) — all server-authz'd
| Method | Path | Handler |
|---|---|---|
| POST | `/api/auth/*` | Auth.js handlers |
| GET | `/api/projects` | List org projects |
| POST | `/api/projects` | Create project (Admin/Designer) |
| GET | `/api/projects/:id/versions` | List versions |
| POST | `/api/projects/:id/versions` | Upload new version (Designer) — multipart; validates TXT/PDF, parses, persists |
| POST | `/api/projects/:id/diffs` | Create & run diff between two versions |
| GET | `/api/diffs/:id` | Get diff + change items |
| POST | `/api/diffs/:id/retry` | Retry failed/timed-out AI call |
| POST | `/api/change-items/:id/decision` | Approve or reject with comment (Reviewer); fans out alerts |
| GET | `/api/approved` | Approved-change feed |
| GET | `/api/alerts` | Current user's alerts (filtered by role/department) |
| POST | `/api/alerts/:id/read` | Mark alert read |
| PATCH | `/api/admin/org` | Update own-org config (Admin) |

---

## 8. File / folder structure

```
.
├── plan.md                         ← this file
├── README.md
├── .env.example
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts                     ← creates Alpha+Beta, 4 seeded users, seeded project+version docs
├── src/
│   ├── app/
│   │   ├── layout.tsx              ← applies per-org theme via CSS vars from session.org
│   │   ├── login/page.tsx
│   │   ├── (authed)/
│   │   │   ├── layout.tsx          ← guards: redirects to /login if no session
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── projects/
│   │   │   │   ├── [id]/page.tsx
│   │   │   │   ├── [id]/upload/page.tsx
│   │   │   │   └── [id]/diffs/[diffId]/page.tsx
│   │   │   ├── approved/page.tsx
│   │   │   ├── alerts/page.tsx
│   │   │   └── admin/org/page.tsx
│   │   └── api/                    ← route handlers listed in §7
│   ├── components/
│   │   ├── ui/                     ← shadcn primitives
│   │   ├── diff/ChangeItemCard.tsx
│   │   ├── diff/SideBySideText.tsx
│   │   ├── forms/UploadForm.tsx
│   │   └── layout/TopNav.tsx       ← reads org branding
│   ├── lib/
│   │   ├── auth.ts                 ← Auth.js config
│   │   ├── authz.ts                ← requireRole, requireOrgMatch, withOrgScope
│   │   ├── db.ts                   ← Prisma client singleton
│   │   ├── ai/
│   │   │   ├── client.ts           ← OpenAI client + timeout wrapper
│   │   │   ├── schema.ts           ← zod ChangeItem schema
│   │   │   └── runDiff.ts          ← prompt, call, validate, evidence-check
│   │   ├── parse/
│   │   │   ├── txt.ts
│   │   │   └── pdf.ts
│   │   └── alerts.ts               ← fan-out logic on approval
│   ├── middleware.ts               ← route-level auth gate
│   └── types/
└── tests/
    ├── authz.test.ts               ← REQUIRED: access-control test
    └── diff.test.ts                ← REQUIRED: AI parsing + evidence-guard test (OpenAI mocked)
```

---

## 9. Multi-tenant reuse / onboarding a new org

Three levers, no code copy:

1. **Config row** — insert an `Organisation` record with name, branding colour, logo URL, approval rules.
2. **Seed users** — run `npx ts-node scripts/add-org.ts --slug gamma --name "Gamma Realty"` which creates the org + an admin user; admin creates the rest.
3. **Theme** — `app/layout.tsx` reads `session.org.brandingPrimary` and writes it to `--brand` CSS variable; all shadcn components pick it up.

**Scaling to 100 orgs** (demo question §08): same path. For true scale we'd add (a) per-org rate limits on OpenAI, (b) async job queue (BullMQ) for diffs, (c) per-org S3 prefixes if we ever upload binary files. These are noted as next-steps, not built.

---

## 10. Security checklist

- [ ] Passwords hashed with bcrypt (cost 12).
- [ ] Session cookies: `HttpOnly`, `Secure`, `SameSite=Lax`.
- [ ] Every API route calls `auth()` + `requireRole()` + `requireOrgMatch()`.
- [ ] Every Prisma query that touches tenant data filters by `orgId` from the session, not the request.
- [ ] Upload size capped (e.g. 2 MB). MIME type sniffed server-side — don't trust `Content-Type`.
- [ ] PDF parser run in try/catch; reject malformed PDFs with a 400.
- [ ] OpenAI key read from `process.env.OPENAI_API_KEY` only on server; never shipped to client.
- [ ] `.env` in `.gitignore`; `.env.example` lists variable **names** only.
- [ ] Rate limit upload + diff endpoints (simple in-memory token bucket, note Redis as prod step).
- [ ] CSRF: Next.js server actions are same-origin + cookie-bound; API routes verify origin for state-changing requests.
- [ ] No orgId / userId in URL query strings for state-changing ops.

---

## 11. Error handling & reliability

| Failure mode | Behaviour |
|---|---|
| Upload wrong MIME | 400 with human message; UI shows inline error; no DB row created. |
| PDF unparseable | 400; same as above. |
| OpenAI 5xx | `Diff` row saved with `status=FAILED` + `errorMessage`; UI shows "AI call failed — Retry". |
| OpenAI timeout (30s) | Same as above; abort via `AbortController`. |
| OpenAI returns invalid JSON (shouldn't happen with structured outputs, but belt-and-braces) | Zod catches it → `FAILED` status → Retry. |
| Evidence snippet not found in source text | ChangeItem is still created but confidence auto-downgraded to UNCERTAIN; UI shows warning badge. |
| Reviewer approves a change whose Diff has been superseded (new version uploaded meanwhile) | Still allowed, but UI warns "Based on v2; latest is now v3". |
| Double-approval race | Decisions are append-only; the first decision sets ChangeItem.status; further decisions rejected with 409. |

---

## 12. Required tests (per PRD §06)

1. **Access-control test** (`tests/authz.test.ts`)
   - Beta Reviewer tries `GET /api/projects/:alphaProjectId` → expect 403.
   - Beta Reviewer tries `POST /api/change-items/:alphaItemId/decision` → expect 403.
   - Alpha Marketing tries to approve → expect 403.
2. **Workflow / AI-parsing test** (`tests/diff.test.ts`)
   - Mock OpenAI to return a canned response for the Cedar Heights v1 vs v2 texts from the PRD.
   - Assert: Diff is created with 3 ChangeItems (facade, clubhouse area, sales gallery date).
   - Assert: Evidence-guard flags any item whose evidence snippet isn't a substring of the source.
   - Assert: Approving a facade change creates an Alert addressed to MARKETING.

Beyond the required two, add smoke tests for: seed script runs, auth round-trip, upload → diff → approve happy path.

---

## 13. Deployment

- **Vercel** for the Next.js app (one project).
- **Neon** for Postgres (one DB, free tier).
- Env vars set in Vercel project settings (not committed): `DATABASE_URL`, `OPENAI_API_KEY`, `AUTH_SECRET`, `AUTH_URL`.
- `vercel-build` script runs `prisma migrate deploy` before `next build`.
- Preview URL per PR; production URL for the submission.
- README documents the exact variable **names** (no values).

---

## 14. Seeded demo data

On `prisma db seed`:
- Orgs: Alpha Realty (slug `alpha`, teal brand), Beta Realty (slug `beta`, amber brand).
- Users (all password `demo1234` for the demo):
  - `designer@alpha.test` — Alpha Designer
  - `reviewer@alpha.test` — Alpha Reviewer
  - `marketing@alpha.test` — Alpha Marketing
  - `reviewer@beta.test` — Beta Reviewer
  - `admin@alpha.test` / `admin@beta.test` — org admins
- Projects: Cedar Heights (Alpha), Maple Court (Beta).
- Versions: Cedar Heights v1 + v2 exact text from PRD §synthetic data; Maple Court v1 only.
- One sample pending diff for Cedar Heights so the reviewer screen isn't empty on first login.

---

## 15. Build phases (sequencing, not time-boxed)

> Per instruction, no time budgets — just a dependency-ordered path.

1. **Bootstrap** — Next.js + TS + Tailwind + shadcn init; Prisma init; Auth.js scaffold.
2. **Schema + seed** — write `schema.prisma`, migrate, write seed script with PRD text. Verify seed produces 2 orgs, 5 users, 3 versions.
3. **Auth** — login page, Credentials provider, session shape `{ userId, orgId, orgSlug, role, department? }`, middleware gate.
4. **Authz helpers** — `requireRole`, `requireOrgMatch`, `withOrgScope`; unit-tested.
5. **Projects + versions API** — list, upload (TXT/PDF), persist with version number.
6. **AI diff** — `lib/ai/runDiff.ts` with structured outputs, evidence guard, timeout, retry endpoint.
7. **Diff UI** — side-by-side viewer + ChangeItemCard with evidence snippets + confidence badges.
8. **Approval flow** — decision endpoint, decision history, alert fan-out.
9. **Approved feed + alerts UI** — Marketing-visible views.
10. **Admin org config page** — rename, brand colour, approval policy toggle.
11. **Tests** — the two required tests + smoke tests.
12. **Deploy** — Vercel + Neon; smoke-test with seeded accounts on prod URL.
13. **README** — setup steps, env-var names, architecture sketch, demo accounts, AI cost notes, limitations.

---

## 16. Live-demo prep (per PRD §08)

- [ ] Architecture diagram ready (can paste the ASCII above).
- [ ] Login as Alpha Designer → upload Cedar Heights v2 → run AI → show pending changes.
- [ ] Login as Alpha Reviewer → approve the facade change → show Marketing alert created.
- [ ] Login as Beta Reviewer → paste Alpha project URL → show 403.
- [ ] Login as Alpha Marketing → attempt approval via direct POST → show 403.
- [ ] Prepare to do a **small live change** (e.g. add "UNCERTAIN only" filter to pending-review screen, or add a validation rule "evidence must be ≥ 5 chars") — practise the diff in advance.
- [ ] Have talking points ready for the §09 discussion questions: isolation, hallucination handling, approval bypass prevention, key storage, outage diagnosis, cost estimation, onboarding 100 orgs.

---

## 17. Known limitations to disclose in README

- AI calls run inline inside the request; a real system would push to a background queue (BullMQ + Redis) so uploads return instantly and diffs process async.
- No file storage for PDFs — only extracted text is persisted. Fine for the PRD scope, but a real system would keep the original binary in S3 for audit.
- Alerts have no delivery guarantee beyond writing a row; a real system would stream via WebSocket/SSE for live updates.
- Rate limiting is in-memory per instance — won't work across multiple Vercel functions. Note Redis-backed limiter as the next step.
- No MFA; demo uses plain credentials.
- Single AI model; no fallback if OpenAI is down. Note Anthropic Claude as a fallback option.

---

## 18. Open questions / decisions parked

- Do uploads trigger an AI diff **automatically** when a prior version exists, or must the Designer click "Run comparison"? → Default to **manual click** (gives the Designer a chance to upload a wrong file and discard without burning an AI call).
- Should rejected changes be re-reviewable? → **No, immutable.** Designer must upload a new version to retry.
- Should Marketing see **pending** changes too, or only approved? → **Only approved**, per PRD §05.
