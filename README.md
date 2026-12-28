# CloudWise

CloudWise is a Next.js cloud cost and elasticity planner for ABES Cloud Hackathon 2026, Problem 2. It estimates monthly costs from the ABES fictional rate card, recommends service and deployment models, simulates 24 hourly capacity requirements, and saves scenarios in Neon PostgreSQL.

## Stack

- Next.js App Router and TypeScript
- Tailwind CSS, Recharts, and Lucide React
- Neon PostgreSQL and Prisma
- Vercel deployment target

## Local setup

1. Install dependencies with `npm ci`.
2. Create `.env.local` from `.env.example` and fill in the values. The Neon CLI already populated the local Neon connection values for the linked project.
3. Configure `DATABASE_URL_UNPOOLED` with the Neon direct connection URL. Prisma uses this variable for application queries and migrations.
4. Set `ROLL_NUMBER` to the hackathon roll number. `AI_API_KEY` is optional; no AI feature is required for core functionality.
5. Set `DEMO_LOGIN_USERNAME`, `DEMO_LOGIN_PASSWORD`, and a private `DEMO_SESSION_SECRET` (at least 32 characters) for evaluator access. Use private values in `.env.local` and Vercel environment variables. The session lasts 12 hours. `/api/health` remains public for the hackathon check.
6. Run `npm run db:generate` and `npm run db:deploy`.
7. Run `npm run dev`.

Never commit `.env.local`. `.env.example` contains variable names and placeholders only.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Next.js app (webpack mode for Windows Prisma compatibility) |
| `npm run build` | Build the production app |
| `npm start` | Run the production build locally |
| `npm test` | Run calculation and input-validation tests |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate -- --name <name>` | Create and apply a development migration |
| `npm run db:deploy` | Apply committed migrations |

## Architecture

```mermaid
flowchart LR
  U[Browser] --> P[Next.js pages]
  P --> H[Route Handlers]
  H --> V[Zod request validation]
  H --> E[Estimate engine]
  H --> O[Prisma ORM]
  O --> N[(Neon PostgreSQL)]
  E --> H
  H --> P
  P --> R[Charts and scenario reports]
  Vercel[Vercel runtime] --- P
  Vercel --- H
```

The browser sends estimates and scenario operations to Next.js Route Handlers. The estimate engine is deterministic and contains no external pricing calls. Scenario records persist the workload JSON and calculated result JSON in Neon.

## API routes

| Method | Route | Behavior |
| --- | --- | --- |
| `GET` | `/api/health` | Checks the database and returns roll number, problem number, and deployment commit hash when provided by Vercel |
| `POST` | `/api/estimate` | Validates a workload and returns recommendations, cost breakdown, elasticity results, and assumptions |
| `GET` | `/api/scenarios` | Lists saved scenarios; optional `limit` from 1 to 100 |
| `POST` | `/api/scenarios` | Saves a workload and freshly calculated results to Neon |
| `GET` | `/api/scenarios/[id]` | Reads one saved scenario |
| `PUT` | `/api/scenarios/[id]` | Renames a scenario or updates its workload and recalculates results |
| `DELETE` | `/api/scenarios/[id]` | Deletes a saved scenario |

Estimate request shape:

```json
{
  "workload": {
    "applicationName": "Student portal",
    "users": 1200,
    "hourlyTraffic": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    "storageGb": 80,
    "transferGb": 300,
    "osControlRequired": false,
    "dataMustStayOnCampus": false
  }
}
```

`hourlyTraffic` must contain 24 finite, non-negative requests-per-second values. APIs return `400` for invalid input, `404` for missing scenarios, and `503` when Neon is unavailable. Scenario and health calls retry transient database connection failures once.

## Calculation rules

- A 30-day month has 720 compute hours.
- Required instances are `max(1, ceil(requests per second / (capacity × 0.70)))`.
- Instance capacities are 100, 200, and 400 req/s for Small, Medium, and Large IaaS; PaaS capacity is 150 req/s.
- Each IaaS tier is sized separately. On-demand IaaS uses the tier with the lowest compute cost; reserved IaaS applies the specified 40% discount to that compute cost.
- Storage and transfer are separate line items for each option.
- On-premise monthly compute is `₹2,40,000 / 36 + ₹3,000`.
- Dynamic savings repeat the supplied 24-hour profile for 30 days. SLA delay hours count hourly demand increases that exceed pre-scale capacity.
- If OS-level control is required, IaaS is recommended. Otherwise, the service model is the lowest rate-card estimate among IaaS, PaaS, and SaaS. Campus-only data selects Private; otherwise Public is selected.

All rates and system parameters live in `src/lib/config.ts`.

## Deployment

Deploy from the repository root with the Vercel CLI or a connected Git repository. Configure these variables in the Vercel project before deployment:

- `DATABASE_URL_UNPOOLED` — Neon direct connection URL used by Prisma
- `ROLL_NUMBER` — hackathon roll number
- `NEXT_PUBLIC_APP_URL` — deployed app URL
- `COMMIT_HASH` — optional fallback commit SHA for CLI deployments not connected to Git; Git-connected Vercel deployments provide `VERCEL_GIT_COMMIT_SHA`
- `AI_API_KEY` — optional
- `DEMO_LOGIN_USERNAME` — evaluator demo account username
- `DEMO_LOGIN_PASSWORD` — evaluator demo account password; keep private
- `DEMO_SESSION_SECRET` — signing secret for the 12-hour HttpOnly login cookie; keep private

Vercel system environment variables supply the deployment commit SHA to `/api/health` when available. Run `npm run db:deploy` as part of deployment setup so the production Neon database has the committed schema.
