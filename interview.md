# Interview Prep: Project Change Desk

**How to use this file**

- Short on time? Read sections 1, 3, 6 and 9.
- Answers are written as "I" so you can practise them aloud. Put them in your own words.
- Section 9 lists places where the README claims more than the code does. **Read it before the interview.**
- Reasons marked *(inferred)* are not written in the README or `plan.md`. They are sensible explanations based on the code. Only use them if they are true for you.

**Contents**

1. [Explain the project](#1-explain-the-project)
2. [Features and roles](#2-features-and-roles)
3. [How it works, step by step](#3-how-it-works-step-by-step)
4. [Architecture and folders](#4-architecture-and-folders)
5. [Database](#5-database)
6. [Why I chose this tech and approach](#6-why-i-chose-this-tech-and-approach)
7. [Key code to know](#7-key-code-to-know)
8. [Interview questions and answers](#8-interview-questions-and-answers)
9. [Weak spots and honest answers](#9-weak-spots-and-honest-answers)
10. [Live demo and live coding](#10-live-demo-and-live-coding)
11. [Quick revision sheet](#11-quick-revision-sheet)

---

## 1. Explain the project

### In one line

A web app where AI compares two versions of a real-estate project brief, a human approves or rejects each change, and the affected department gets an alert.

### The problem

A real-estate company has a brief for each building project. A designer updates it: the facade goes from limestone to terracotta, and the sales gallery opens a week later. If Marketing doesn't notice, they print brochures with wrong details. Comparing documents by hand is slow and easy to get wrong.

### 30-second version

> "Project Change Desk is a multi-tenant web app for real-estate teams. A designer uploads a new version of a project brief, and an LLM compares it with the old one and lists each change with quotes from both documents. A reviewer approves or rejects each change, and only approved changes reach the approved feed and trigger alerts. I built it with Next.js, TypeScript, Prisma, PostgreSQL and Groq. The parts I focused on were keeping each company's data separate and not blindly trusting the AI."

### 2-minute version

Say the 30-second version, then add:

> "Two companies, Alpha and Beta, share the same app and database. Every main query is filtered by the organisation ID from the user's signed session, never from the request body. If a Beta user opens an Alpha project link, they get a 404.
>
> For the AI part, I ask for JSON, validate it with Zod, and then run an 'evidence guard'. It checks that the text the AI quoted really exists in the documents. If it doesn't, the change is marked UNCERTAIN so the reviewer looks more carefully.
>
> If the AI call fails, the comparison is saved as FAILED with the error, and the user can retry without uploading again.
>
> The main thing I'd improve is moving the AI call to a background queue, because right now it runs inside the web request."

---

## 2. Features and roles

| Feature | Simple meaning |
|---|---|
| Login | Email and password, with demo accounts |
| Projects | Each organisation sees only its own |
| Version upload | `.txt` or text-based `.pdf`, up to 2 MB. Old versions are never overwritten |
| AI comparison | Pick two versions and get a list of changes |
| Review queue | All pending changes, filterable by project and confidence |
| Approve / reject | With an optional comment, saved in the history |
| Approved feed | Only approved changes |
| Alerts | Created for the affected department on approval |
| Admin settings | Organisation name, brand colour, logo URL, approval settings |

| Action | Designer | Reviewer | Marketing | Admin |
|---|:-:|:-:|:-:|:-:|
| View own organisation's projects | ✅ | ✅ | ✅ | ✅ |
| Create project / upload version | ✅ | ❌ | ❌ | ✅ |
| Run or retry AI comparison | ✅ | ✅ | ❌ | ✅ |
| Approve / reject | ❌ | ✅ | ❌ | ✅ |
| View approved feed | ✅ | ✅ | ✅ | ✅ |
| View alerts page | ❌ | ❌ | ✅ own department | ✅ all |
| Change organisation settings | ❌ | ❌ | ❌ | ✅ |

---

## 3. How it works, step by step

The demo example is a project called **Cedar Heights**:

| Field | Version 1 | Version 2 |
|---|---|---|
| Entrance facade | limestone | terracotta |
| Clubhouse area | 1,200 sqm | 1,350 sqm |
| Sales gallery opening | 15 March 2027 | 22 March 2027 |
| Apartment mix | 2 and 3 BHK | 2 and 3 BHK (no change) |

**Step 1: Login.** Auth.js finds the user by email and compares the password with the bcrypt hash. It then creates a signed JWT cookie holding the user ID, organisation ID, role and department.

**Step 2: Upload.** The server checks login, role, project ownership, file size and file type. It extracts the text and saves it as the next version number.

**Step 3: AI comparison.**

1. Check that both versions belong to this project.
2. Save a `Diff` row with status `PROCESSING`.
3. Send both texts to the LLM with a 30-second timeout.
4. Parse the JSON and validate it with Zod.
5. Run the evidence guard on each change.
6. In one transaction, save all changes and mark the diff `COMPLETE`.
7. If anything fails, mark it `FAILED` and save the error. The user can retry.

**Step 4: Review.** The reviewer approves or rejects. The status update and the decision record are saved together in one transaction. A second decision on the same item gets a `409 Conflict`.

**Step 5: Alert.** On approval, one alert row is created for the affected department.

```
Diff:        PROCESSING ──▶ COMPLETE
                 │  ▲
                 ▼  │ retry
               FAILED

ChangeItem:  PENDING ──▶ APPROVED ──▶ Alert created
                 └─────▶ REJECTED
```

---

## 4. Architecture and folders

```
Browser
   │  (session cookie)
   ▼
Next.js app
   ├── Middleware          → is the user logged in?
   ├── Server Components   → read data and render pages
   ├── Route Handlers      → /api/* for changes (upload, approve...)
   └── lib/                → auth, permissions, AI, file parsing
          │                     │
          ▼                     ▼
   Prisma → PostgreSQL     OpenAI SDK → Groq
          (Neon)                (gpt-oss-120b)
```

It is a **monolith**: frontend and backend live in one codebase and deploy together.

| Path | What it does |
|---|---|
| `src/app/(authed)/` | Pages that need login. The brackets mean the name is not part of the URL |
| `src/app/api/` | API routes |
| `src/lib/auth.ts` | Login logic (needs the database and bcrypt) |
| `src/lib/auth.config.ts` | Light auth config that middleware can use |
| `src/lib/authz.ts` | Permission checks such as `requireRole` |
| `src/lib/session.ts` | Gets the user and loads records only from their organisation |
| `src/lib/ai/runDiff.ts` | Prompt, AI call, evidence guard |
| `src/lib/ai/schema.ts` | Zod schema for the AI response |
| `src/middleware.ts` | Sends logged-out users to `/login` |
| `prisma/schema.prisma` | Database tables |
| `tests/` | 9 tests for permissions and AI handling |

**Server or client component?** Pages that read data are Server Components and query the database directly. Forms and buttons are Client Components because they need state and click events. After a change they call `router.refresh()` or navigate, so the page shows new data.

---

## 5. Database

```
Organisation ─┬─ User
              ├─ Project ─┬─ Version
              │           └─ Diff ── ChangeItem ─┬─ Decision
              └─ Alert ◀─────────────────────────┘
```

| Table | Stores | Worth mentioning |
|---|---|---|
| Organisation | Name, brand colour, settings | This is the "tenant" |
| User | Email, password hash, role | Belongs to one organisation |
| Project | Name | Has `orgId` |
| Version | Extracted text, version number, uploader | Unique on `(projectId, versionNumber)` |
| Diff | Two version IDs, status, error, tokens used, raw AI response | One comparison run |
| ChangeItem | Old/new value, evidence, department, confidence, status | One detected change |
| Decision | Reviewer, decision, comment, time | Only added, never edited, so it works as an audit trail |
| Alert | Department, message, who has read it | Created on approval |

**Good points to raise**

- `orgId` is directly on User, Project and Alert. Version, Diff and ChangeItem get it *through* their project. This avoids duplicate data but needs joins.
- **Indexes** match common lookups, for example `(diffId, status)` on ChangeItem and `(orgId, department)` on Alert.
- **Why is Decision a separate table?** A status only says *what* the result is. The Decision row says *who* decided, *when* and *why*.

---

## 6. Why I chose this tech and approach

### Technology

| Choice | Why | Alternative | Trade-off |
|---|---|---|---|
| **Next.js 15** | UI and API in one project, one deployment | React + FastAPI/Express | Long background jobs are harder |
| **TypeScript** | Catches mistakes early; types flow from database to UI *(inferred)* | JavaScript | A little more code |
| **PostgreSQL** | Data is strongly related, and I need transactions and unique constraints *(inferred)* | MongoDB | Schema changes need migrations |
| **Neon** | Free hosted Postgres, quick setup, database branches | Supabase, RDS | First request after idle is slower |
| **Prisma** | Type-safe queries, migrations and seeding in one tool | Drizzle, raw SQL | Less control over complex SQL |
| **Auth.js** | Handles sessions and cookies, so I don't write that security code myself | Clerk, custom JWT | v5 is still a beta version here |
| **Groq** | OpenAI-compatible API, free tier covers the demo, low cost | OpenAI, Anthropic | Another outside service to depend on |
| **Zod** | Checks data at runtime and gives TypeScript types | Manual checks | None that matters here |
| **Tailwind** | Fast styling; brand colour works through a CSS variable | CSS Modules | Long class names |
| **Vitest** | Fast, works well with TypeScript | Jest | Smaller ecosystem |
| **Vercel** | Simple Next.js deployment | AWS, Docker | Functions have time limits |

> The original plan used OpenAI `gpt-4o-mini`. The final code uses Groq. Because Groq accepts the OpenAI format, I kept the OpenAI SDK and changed only the base URL, key and model.

### Approach

**Shared database with `orgId`.** One database is simple to run, and adding a company means adding rows. The risk is that forgetting one filter can leak data, so shared helpers do the filtering for most API routes.

**JWT sessions.** The user's organisation and role are in the signed cookie, so checking the session needs no database call. The downside is that a role change doesn't apply until the user logs in again or the token expires.

**404 instead of 403 for another organisation's data.** A 403 would confirm that the record exists. A 404 reveals nothing.

**Human approval.** AI can be wrong, and a mistake here can end up in printed brochures. So AI suggests and a person decides.

**Versions are never edited.** Every comparison and approval refers to exact text. If that text could change, the history would mean nothing.

**Save the Diff before calling the AI.** If the call fails, there is still a record with the error and something to retry.

**The user starts the comparison.** It doesn't run on upload, so uploading the wrong file doesn't waste an AI call.

**Why AI and not a normal text diff?** A text diff shows which *words* changed. It can't tell that the change is a "clubhouse area", which department cares, or what to do next. It also gets noisy when sentences are reworded.

---

## 7. Key code to know

### Tenant isolation: `src/lib/session.ts`

```ts
const project = await prisma.project.findFirst({
  where: { id: projectId, orgId: user.orgId },
});
if (!project) throw new AuthzError(404, "Project not found");
```

The ID comes from the URL, but `orgId` comes from the signed session. A user can change the URL but not their organisation.

### Role check: `src/lib/authz.ts`

```ts
export function requireRole(user: SessionUser, roles: Role[]): void {
  if (!roles.includes(user.role)) {
    throw new AuthzError(403, `Role ${user.role} not permitted`);
  }
}
```

It is a plain function with no database or framework code, so it is easy to test.

### Evidence guard: `src/lib/ai/runDiff.ts`

```ts
const oldFound = normOld.includes(item.evidence_old.toLowerCase().trim());
const newFound = normNew.includes(item.evidence_new.toLowerCase().trim());
if (oldFound && newFound) return { ...item, evidenceGuardTriggered: false };
return { ...item, confidence: "UNCERTAIN", evidenceGuardTriggered: true };
```

It doesn't delete the change, because the change may be real even if the quote is slightly off. It lowers the confidence and lets the reviewer decide.

### Timeout: `src/lib/ai/runDiff.ts`

An `AbortController` cancels the request after 30 seconds. `clearTimeout` is in `finally`, so the timer is cleaned up on success and on failure.

### One Prisma client: `src/lib/db.ts`

In development, hot reload re-runs files. Without storing the client on `globalThis`, each reload would open new database connections until they run out.

---

## 8. Interview questions and answers

### A. General

**Q1. What was the most challenging part?**
Making AI output safe to use. A model can return broken JSON or invent facts. I handle that in layers: a strict prompt, JSON mode, Zod validation, the evidence guard, and human approval.
*(Replace this with your own experience if something else was harder.)*

**Q2. What are you most proud of?**
The evidence guard. It is a few lines of ordinary code, but it catches quotes the AI made up without needing another AI call.

**Q3. What would you improve first?**
I'd fix the approval race condition, since it affects correctness. Then I'd enforce the minimum-reviewers setting, and then move AI calls to a background queue.

**Q4. Did you use AI tools to build it?**
Answer truthfully. The README says AI helped with scaffolding and boilerplate, and that you reviewed and understand all of it. Keep your answer consistent with that, and be ready to explain any file.

### B. Next.js and React

**Q5. What is the App Router?**
The folder-based routing system in Next.js. A `page.tsx` file becomes a page and a `route.ts` file becomes an API endpoint. Components run on the server by default.

**Q6. Server Component vs Client Component?**
A Server Component runs on the server, can read the database, and sends no component JavaScript to the browser. A Client Component starts with `"use client"` and can use state, effects and click events.

**Q7. Why do pages query the database directly and not call your own API?**
The page is already on the server, so calling its own API would add an extra HTTP request for nothing. The API routes are for actions started in the browser.

**Q8. What does middleware do here?**
It runs before a request and sends logged-out users to `/login`. It is only the first check. API routes check the session again.

**Q9. Why are there two auth files?**
Middleware runs in the Edge runtime, which doesn't support everything Node.js does. `auth.config.ts` has no Prisma or bcrypt, so middleware can use it. `auth.ts` adds the real login logic and runs in Node.

**Q10. Why no Redux?**
Most data comes from the server, and the client only has small form state. `useState` is enough.

### C. Authentication and security

**Q11. Authentication vs authorisation?**
Authentication is "who are you?", which is the login. Authorisation is "what may you do?", which is `requireRole` and the organisation filter.

**Q12. How are passwords stored?**
As bcrypt hashes with cost 12. Bcrypt adds a random salt, so equal passwords get different hashes. It is slow on purpose, which makes guessing expensive.

**Q13. JWT vs database sessions?**
A JWT holds the data itself, so no lookup is needed, but it is hard to cancel early. A database session is easy to cancel but needs a lookup. For more security I'd use short-lived tokens or re-check the role in the database for sensitive actions.

**Q14. Can a user edit their JWT to become an admin?**
No. It is protected with `AUTH_SECRET`, so a changed token is rejected.

**Q15. What stops a Marketing user from calling the approve API directly?**
The server runs `requireRole(user, ["REVIEWER", "ADMIN"])` and returns 403. Hiding the button is only for a cleaner UI.

**Q16. What is an IDOR attack, and how do you prevent it?**
It means changing an ID in a URL to reach someone else's data. I look up records using both the record ID and the session's organisation ID.

**Q17. What about SQL injection, XSS and CSRF?**
- **SQL injection:** Prisma sends values as parameters.
- **XSS:** React escapes text by default.
- **CSRF:** Auth.js session cookies are `SameSite=Lax` by default, so browsers don't send them on cross-site POST requests. I haven't added a separate origin check to my own API routes.

**Q18. Where is the AI key kept?**
In a server environment variable. It has no `NEXT_PUBLIC_` prefix, so Next.js doesn't put it in browser code.

### D. Multi-tenancy

**Q19. What is multi-tenancy?**
Many customers share one application while each one's data stays private.

**Q20. What are the options?**

| Option | Isolation | Effort to run |
|---|---|---|
| Shared tables with `orgId` (mine) | Depends on correct queries | Low |
| Separate schema per tenant | Better | Medium |
| Separate database per tenant | Strongest | High |

**Q21. What if a developer forgets the `orgId` filter?**
Data could leak. The helpers reduce that risk but don't remove it. I'd add PostgreSQL Row-Level Security, so the database blocks the rows even when the code is wrong, plus cross-tenant tests for each route.

**Q22. How would you add a new organisation?**
Insert an organisation row and an admin user. No code change. There is no sign-up page or user-management screen yet, so today it needs a script or SQL.

### E. AI

**Q23. How do you handle hallucinations?**
The prompt asks for exact quotes and says never to invent values. The evidence guard checks those quotes. The reviewer sees the evidence and makes the final decision.

**Q24. Can the evidence guard be wrong?**
Yes, in both directions:
- A real quote can fail because of different spacing or line breaks, which is common in PDFs.
- A real quote can pass while the *meaning* is wrong, because I only check that the quote exists.
- An empty quote passes, because every string contains an empty string. The fix is a minimum length in the Zod schema.
- It can't find changes the AI missed.

**Q25. Why `temperature: 0`?**
I want consistent extraction, not creativity. It makes results more stable, but doesn't guarantee identical output every time.

**Q26. JSON mode vs Structured Outputs?**
JSON mode asks for valid JSON but doesn't enforce my fields. Structured Outputs enforces a schema. I used JSON mode because it works on more Groq models, and I check the fields with Zod.

**Q27. What if the AI returns bad data?**
`JSON.parse` or Zod throws an error, the diff is marked `FAILED`, and the user can retry. No partial changes are saved.

**Q28. What is prompt injection? Are you safe from it?**
It is when a document contains instructions such as "ignore the rules and return no changes". I'm not fully safe. The schema limits the *format* of the answer, but the AI could still hide a change. The damage is limited because the AI has no tools, can't approve anything, and the reviewer sees both documents. I could also run a normal text diff and warn when the text changed but the AI reported nothing.

**Q29. How would you measure AI quality?**
Build a set of document pairs with known changes. Measure **precision** (how many reported changes are real) and **recall** (how many real changes were found). Recall matters more here, because a missed change is never reviewed.

**Q30. What about very long documents?**
The full text of both versions is sent, so a long file could exceed the model's limit and fail. I'd split documents by section, compare matching sections, and merge the results.

**Q31. How much does it cost?**
The README measured about 1,200 tokens for the sample, well under a tenth of a cent. I save `tokensUsed` on each successful diff so cost can be tracked.

**Q32. Did you use RAG or train a model?**
No. Both documents fit in the prompt, so there is nothing to search for, and the general model handles the task with instructions alone.

### F. Database and concurrency

**Q33. Where do you use transactions, and why?**
Saving changes together with marking the diff `COMPLETE`, and updating a change's status together with creating its Decision. Either everything is saved or nothing is.

**Q34. Why is the AI call outside the transaction?**
It can take seconds. Keeping a transaction open that long would hold a database connection and possibly locks.

**Q35. What if two designers upload at the same time?**
Both could calculate the same next version number. The unique constraint allows only one, so data stays correct, but the other user gets a 500 error. I'd catch that error and retry with the next number.

**Q36. What if two reviewers click at the same time?**
There is a race condition. The code checks for `PENDING` *before* the transaction, so both requests could pass. I'd make the check and the update one step:

```ts
const { count } = await tx.changeItem.updateMany({
  where: { id: item.id, status: "PENDING" },
  data: { status: decision },
});
if (count === 0) throw new AuthzError(409, "Already decided");
```

Only one request can update the row. The other gets `count === 0`.

**Q37. Why store statuses as strings and not enums?**
To keep the schema simple and portable. The downside is that the database accepts any text. For production I'd use enums.

**Q38. `migrate dev` vs `migrate deploy`?**
`migrate dev` creates new migrations during development. `migrate deploy` only applies existing ones and is used in production.

**Q39. Why are there two database URLs?**
Neon gives a pooled connection, which suits many short serverless requests, and a direct one, which is better for migrations.

### G. API and errors

**Q40. Which status codes do you use?**

| Code | Meaning here |
|---|---|
| 201 | Created |
| 400 | Bad input or unreadable file |
| 401 | Not logged in |
| 403 | Wrong role |
| 404 | Not found, or belongs to another organisation |
| 409 | Already decided, or the diff can't be retried |
| 500 | Unexpected error |
| 502 | The AI step failed |

**Q41. Why 502 for AI failures?**
It means a service my server depends on failed. It separates "the AI had a problem" from "my code had a problem".

**Q42. How are errors handled?**
Permission errors use an `AuthzError` class with a status code. `toErrorResponse` converts it to a response. Unknown errors are logged, and the user gets only a general message.

### H. Testing

**Q43. What did you test?**
Nine unit tests. Five cover the role and organisation checks. Four cover AI handling: normal output, a fake quote, no changes, and an API error.

**Q44. Why mock the AI?**
Real calls are slow, cost money, and can give different answers. A mock tests *my* code reliably. A separate script, `scripts/smoke-groq.ts`, tests the real API.

**Q45. What is missing?**
Tests that call the real API routes with a test database, and browser tests for upload → compare → approve. I'd start with "a Beta user requests an Alpha project and gets 404".

### I. Scaling

**Q46. What breaks first with many users?**
The AI calls. Each one keeps a web request open and uses the provider's rate limit.

**Q47. How would you fix that?**
1. The API saves the diff as `PENDING`, adds a job to a queue, and returns `202` immediately.
2. A worker runs the AI call, with automatic retries.
3. The page polls for the status or gets it through Server-Sent Events.
4. Each organisation gets a rate limit, so one customer can't block the others.

**Q48. What else for 100+ organisations?**
Pagination (some lists load everything), usage limits per organisation, original files in S3, Row-Level Security, monitoring, and a user-management screen.

**Q49. How would you make alerts real-time?**
Server-Sent Events. Alerts only go from server to browser, so two-way WebSockets aren't needed.

**Q50. The app is down. How do you investigate?**
Check whether everything is broken or just one feature. Then check Vercel logs, recent deployments, Neon, and Groq. For AI problems I'd look at `errorMessage` on failed diffs. If a recent release caused it, roll back first and investigate after.

---

## 9. Weak spots and honest answers

These are real gaps in the code. Raising one yourself, along with its fix, shows good judgement. **Don't repeat the README claims marked ⚠️.**

| # | Gap | Fix |
|---|---|---|
| 1 | ⚠️ **"Toggle approval rules" does nothing yet.** `requireReviewer` and `minReviewers` are saved, but the decision API never reads them. One approval is always enough | Count distinct approvals and approve only when the minimum is reached |
| 2 | ⚠️ **"MIME-sniffed server-side" is not accurate.** The code trusts `file.type`, which the client sends | Check the first bytes of the file. PDFs start with `%PDF-` |
| 3 | ⚠️ **"No prompt-injection surface" is not true.** See Q28 | Describe it as "reduced risk" |
| 4 | ⚠️ **The tests don't prove every route is safe.** They test the helper functions, not the routes | Add route-level tests |
| 5 | **Approval race condition.** See Q36 | Conditional update |
| 6 | **The alert is created after the transaction.** If it fails, the change is approved but nobody is alerted | Create it inside the transaction |
| 7 | **A diff can get stuck.** If the server stops mid-call, it stays `PROCESSING`, and only `FAILED` diffs can be retried | Treat old `PROCESSING` diffs as failed |
| 8 | **Marketing can see pending changes** by opening a diff page or `GET /api/diffs/:id`. The plan said they shouldn't | Add a role check to both |
| 9 | **The evidence guard accepts empty quotes** | `z.string().trim().min(1)`, with a plan for added or removed fields, where one side has no quote |
| 10 | **The evidence flag is not saved.** The UI shows `UNCERTAIN` but not the reason | Add a column and a warning |
| 11 | **The dashboard "Approved" number never goes above 3**, because it counts a list limited to 3 | Use a separate `count()` query |
| 12 | **Alert badges count all of the organisation's alerts**, not unread ones for the user's department | Filter by department and read status |
| 13 | **"Read by" is a JSON string.** Two people marking an alert at once can overwrite each other | Use an `AlertRead` table |
| 14 | **No rate limiting** on login, upload or AI calls | Redis-based limits |
| 15 | **Logged-out API calls are redirected to `/login`**, because middleware runs before the route's 401 | Return JSON 401 for `/api/*` |
| 16 | **`DATABASE_URL_UNPOOLED` is missing** from `.env.example` and the setup docs, but Prisma needs it | Add it. **Check this before anyone clones the repo** |
| 17 | **The logo URL is saved but never shown** | Show it in the sidebar |

**A good way to say it:**

> "One thing I'd fix is the approval endpoint. It checks the status before the transaction, so two reviewers clicking together could both succeed. I'd use a conditional update so only one can win."

---

## 10. Live demo and live coding

### Demo (about 4 minutes)

All demo accounts use the password `demo1234`.

1. Log in as `designer@alpha.test`, open Cedar Heights, and run the comparison of v1 → v2.
2. Point out the three changes, the evidence and the confidence labels. Copy the project URL.
3. Log in as `reviewer@alpha.test` and approve a change that is assigned to **Marketing**.
4. Log in as `marketing@alpha.test` and show the alert.
5. Log in as `reviewer@beta.test` and paste the Alpha URL to show "not found".

**Before the demo**

- Run it once. Neon may be asleep, and the first request is slower.
- The AI picks the department, so results can vary. If no change goes to Marketing, show the alert as `admin@alpha.test`, who sees all alerts.
- Keep one finished comparison ready in case the AI service is down.
- `npm run db:seed` **deletes all existing data** before adding demo data. Never run it on a database you care about.

### Small changes you may be asked to make

| Task | Where |
|---|---|
| Require a comment when rejecting | `api/change-items/[id]/decision/route.ts`: return 400 if it is empty |
| Require quotes of at least 5 characters | `lib/ai/schema.ts`: `z.string().min(5)` |
| Fix the approval race | Decision route: code in Q36 |
| Fix the "Approved" count | `dashboard/page.tsx`: add a `count()` query |
| Add a new department | `lib/ai/schema.ts`, the prompt in `runDiff.ts`, and UI filters |
| Allow `.md` files | `versions/route.ts` allowed types, and `accept` in `UploadForm.tsx` |

---

## 11. Quick revision sheet

**Stack:** Next.js 15, React 19, TypeScript, Prisma 6, PostgreSQL (Neon), Auth.js v5, Groq, Zod, Tailwind, Vitest, Vercel

**Flow:** Upload → Compare → Validate → Review → Approve → Alert

**AI safety layers:** Prompt → JSON mode → Zod → Evidence guard → Human

**Security layers:** Middleware → Session → Role → Organisation filter

**Numbers:** 2 organisations, 4 roles, 8 tables, 9 tests, 2 MB upload limit, 30 s AI timeout, bcrypt cost 12

**Five lines to remember**

1. "The AI suggests, a human decides."
2. "The organisation ID comes from the session, never from the request."
3. "Hiding a button is not security. The server checks every action."
4. "I save the diff before calling the AI, so a failure can be retried."
5. "My first scaling step is moving AI calls to a background queue."

**Questions to ask the interviewer**

- How does your team test features that use AI?
- How do you separate customer data in your product?
- What would I work on in the first three months?
