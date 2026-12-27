# Lab Loans

Campus Resource Booking Service, variant 0 (lab equipment / loan).
CSC337 Advanced Web Technologies, Lab Final. **Nabeel Ahmad, FA23-BCS-140**

- Live site: https://campus-lab-loans.vercel.app
- Health check: https://campus-lab-loans.vercel.app/api/health

- `api/` is the midterm Express service, completed with the `/api/v1` contract
- `web/` is the Next.js frontend for the final
- `REPORT.docx` is the project report with screenshots
- `DECISIONS.md` explains the rendering strategy of each page
- `evidence/` has the test output, logs, health check and screenshots (files named `live-` are from the live site, the rest from a local production build)

## Run it

Needs Node 20 or newer. Use two terminals.

```
cd api
npm install
npm start          # http://localhost:4000
```

```
cd web
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

Sign in with `student1` / `pass1234` or `staff1` / `pass1234`.

To see the 409: borrow 3 digital oscilloscopes as `student1`. Only 1 is on the shelf.

## Tests

```
cd api && npm install && npm test              # API

cd web && npx playwright install chromium      # once
npm test                                       # component tests, then end-to-end
```

The end-to-end run starts its own API with an in-memory database, so it does not change your data.

## Where each requirement is

| Question | Files (in `web/`) |
|---|---|
| Q1 pages, layout, 404 | `src/app/` |
| Q2a TanStack Query, optimistic update, 409 | `src/hooks/use-bookings.ts`, `src/components/dashboard.tsx`, `booking-form.tsx` |
| Q2b NextAuth, role, middleware, server check | `src/lib/auth.ts`, `src/middleware.ts`, `src/app/staff/page.tsx`, `src/app/api/bookings/[id]/status/route.ts` |
| Q3 tests | `__tests__/`, `e2e/`, `evidence/tests.png` |
| Q4 health, logs | `src/app/api/health/route.ts`, `src/lib/logger.ts`, `evidence/health.txt`, `evidence/logs.txt` |

## Deploy to Vercel

Two projects from this one repository:

1. Root directory `api`. Copy its address after it deploys.
2. Root directory `web`, with the environment variable `API_BASE_URL` set to that address.

`NEXTAUTH_SECRET` and `JWT_SECRET` are optional: a random value is created for each deployment when they are
missing, so people have to sign in again after a new deployment.

**Data on Vercel:** without a database the API keeps its SQLite file in the server instance's temporary folder, so new
loans disappear when Vercel restarts it and the demo data comes back. To keep them, add a Turso database to the `api`
project (it needs `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`) and redeploy. No code change is needed.
