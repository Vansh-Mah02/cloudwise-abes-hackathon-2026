# CloudWise viva preparation

## 1. Project in one minute

CloudWise is a cloud cost and elasticity planning application for ABES Cloud Hackathon 2026, Problem 2. A user enters an application name, number of users, 24 hourly request rates, storage, data transfer, and two constraints. The app validates the workload, compares IaaS, reserved IaaS, PaaS, SaaS, and on-premise costs using the ABES fictional rate card, and shows rule-based service and deployment recommendations. It also simulates hourly capacity, compares fixed and dynamic provisioning, and saves scenarios in Neon PostgreSQL.

**Important distinction:** the rupee values are hypothetical workload estimates from the hackathon rate card. They are not Vercel or Neon invoices, and the app is not a live autoscaler.

## 2. Problem statement and solution

Cloud teams need to balance capacity, cost, control, and data-location requirements. Peak-only capacity can leave resources idle at quieter hours. A service-model decision can also change how much infrastructure management a team must do.

CloudWise turns workload assumptions into comparable outputs:

1. Validate the workload, including exactly 24 non-negative hourly traffic values.
2. Calculate five monthly cost options and show compute, storage, transfer, and total separately.
3. Apply rules to recommend a service model and a deployment model.
4. Simulate fixed and dynamic instance requirements from the traffic profile.
5. Save, revisit, compare, update, or delete scenarios in Neon.

## 3. Architecture and technology

| Layer | Technology | Role |
| --- | --- | --- |
| Frontend | Next.js App Router, React, TypeScript, Tailwind CSS, Recharts, Lucide React | Pages, forms, navigation, charts, and reports |
| Backend | Next.js Route Handlers, Zod, TypeScript | HTTP APIs, validation, estimation, and scenario operations |
| Estimation | `src/lib/estimate.ts`, configured values in `src/lib/config.ts` | Deterministic costs, recommendations, and elasticity calculations |
| ORM | Prisma | Typed database model and database queries |
| Database | Neon PostgreSQL | Persistent scenario data |
| Deployment | Vercel | Hosts the Next.js app and API routes |
| Version control | GitHub | Stores source and migration history |

Request flow: browser → Next.js API route → Zod validation → estimate engine or Prisma → JSON response. Prisma reads the server-only `DATABASE_URL_UNPOOLED` variable. The browser never receives this database credential.

## 4. Features you can demonstrate

- Dashboard with estimated cost, capacity, savings and recent scenarios.
- Workload configuration with templates for College ERP, Food Delivery, E-commerce and Video Streaming.
- Cost comparison across five options.
- Service and deployment recommendations with reasons and alternatives.
- Elasticity simulation over a 24-hour profile.
- Scenario create, list, retrieve, rename/update, compare and delete.
- Scenario-specific page at `/scenario/[id]`.
- Downloadable PDF report.
- Health API at `/api/health`.

There is no CloudWise login flow. An evaluator does not need a test account if the deployed app is accessible. An AI assistant is not implemented; `AI_API_KEY` is optional and unused for core features.

## 5. Rate card and formulas

### Rates from the project brief

| Item | Rate |
| --- | ---: |
| IaaS Small / Medium / Large | ₹4 / ₹8 / ₹16 per hour |
| Reserved IaaS | 40% discount on compute |
| PaaS | ₹6 per instance-hour |
| SaaS | ₹150 per user per month |
| On-premise | ₹2,40,000 amortized over 36 months + ₹3,000 monthly operations |
| Storage | ₹2 per GB per month |
| Data transfer | ₹5 per GB |

Capacities: Small 100 RPS, Medium 200 RPS, Large 400 RPS, PaaS 150 RPS. A 30-day month has 720 compute hours. Utilization target is 70%. Minimum fleet size is one instance.

**Required instances** = `max(1, ceil(requests per second / (instance capacity × 0.70)))`

**Monthly compute for hourly instance pricing** = `instances × hourly rate × 720`

Storage and transfer are added separately to every option. Reserved IaaS discounts compute only. SaaS compute is `users × ₹150`. On-premise monthly compute is `₹2,40,000 / 36 + ₹3,000`.

### Worked example

Illustrative input: 1,200 users, 80 GB storage, 300 GB transfer, 23 hours at 40 RPS and one peak hour at 200 RPS, no OS-level control, and no campus-only data requirement.

- Storage: `80 × ₹2 = ₹160`.
- Transfer: `300 × ₹5 = ₹1,500`.
- Shared storage plus transfer: `₹1,660`.
- Small IaaS target capacity: `100 × 70% = 70 RPS`.
- Peak IaaS size: `ceil(200 / 70) = 3 Small instances`.
- On-demand IaaS compute: `3 × ₹4 × 720 = ₹8,640`; total `₹10,300`.
- Reserved IaaS compute: `₹8,640 × 60% = ₹5,184`; total `₹6,844`.
- PaaS size: `ceil(200 / (150 × 70%)) = 2`; compute `2 × ₹6 × 720 = ₹8,640`; total `₹10,300`.
- SaaS compute: `1,200 × ₹150 = ₹180,000`; total `₹181,660`.
- On-premise compute: `₹240,000 / 36 + ₹3,000 = ₹9,666.67`; total `₹11,326.67`.

The output’s lowest total across all five options is Reserved IaaS at ₹6,844. The service recommendation compares **on-demand IaaS, PaaS, and SaaS**, so IaaS and PaaS tie at ₹10,300 and the code’s alphabetical tie-break selects IaaS. This distinction is useful if an evaluator asks why the recommended service and lowest-cost row differ.

## 6. Elasticity example

For the same 24-hour profile and the selected Small IaaS tier:

- One hour at 200 RPS requires 3 instances; each 40-RPS hour requires one.
- Fixed provisioning keeps 3 instances for 24 hours: `3 × 24 = 72 instance-hours`.
- Dynamic provisioning uses `23 × 1 + 1 × 3 = 26 instance-hours`.
- Wasted fixed capacity: `72 − 26 = 46 instance-hours`.
- Over-provisioning: `46 / 72 × 100 = 63.9%`.
- Daily compute savings: `46 × ₹4 = ₹184`.
- Repeated 30-day monthly savings estimate: `₹184 × 30 = ₹5,520`.
- At the 40-to-200 RPS jump, current safe capacity is 70 RPS. The model counts the configured one-hour scale-up delay as one SLA breach hour.

This is a simplified model. It repeats the same 24-hour profile for 30 days and does not model real cloud provider scaling behavior.

## 7. API and query handling

| Method | Route | What it does |
| --- | --- | --- |
| GET | `/api/health` | Runs `SELECT 1`; returns database status, roll number, problem number 2, and commit hash when available |
| POST | `/api/estimate` | Validates a workload and returns cost, recommendation and elasticity results |
| GET / POST | `/api/scenarios` | Lists scenarios (limit 1–100) or creates a persisted scenario |
| GET / PUT / DELETE | `/api/scenarios/[id]` | Retrieves, updates/recalculates, or deletes one scenario |

Request handling: parse JSON → validate with strict Zod schemas → run estimate or database operation → return JSON with an HTTP status. Invalid JSON or fields return 400. Missing records return 404. Database unavailability returns 503. Scenario and health operations retry a listed transient connection failure once, for two attempts total.

## 8. Data, security and deployment

The Prisma `Scenario` model stores `id`, `name`, `applicationName`, workload JSON, results JSON, `createdAt`, and `updatedAt`; `updatedAt` has an index. On create, the server calculates results again from the submitted workload before writing them.

Environment variables include `DATABASE_URL_UNPOOLED`, `ROLL_NUMBER`, `NEXT_PUBLIC_APP_URL`, optional fallback `COMMIT_HASH`, and optional `AI_API_KEY`. Never show or send `.env.local` or the actual database URL in a screen share. The deployed health response may show the roll number and commit hash, but should not show database credentials.

App URL: <https://cloudwise-abes-hackathon-2026.vercel.app>
Health URL: <https://cloudwise-abes-hackathon-2026.vercel.app/api/health>

Before evaluation, verify the evaluator can reach the Vercel deployment. The project has previously shown Vercel Deployment Protection, which can block outside viewers. Confirm the current access setting before the demo.

## 9. Limitations to state accurately

- Costs use the ABES fictional rate card, not actual cloud invoices.
- The elasticity view is a simulation, not a production autoscaler.
- Deployment recommendation currently selects Public or Private. Hybrid and Community appear as alternatives but are not automatically selected.
- Service recommendation uses the OS-control rule, then compares on-demand IaaS, PaaS and SaaS. Reserved IaaS remains a separate cost option.
- There is no user login, tenant boundary, or AI workload assistant.
- The scenario share link is an app URL. Anyone with access to the deployment and scenario identifier may be able to view that scenario; avoid saving sensitive real workload information.

## 10. Likely viva questions and answers

### What problem does CloudWise solve?
It gives a user a consistent way to compare service models, monthly rate-card costs and capacity under an hourly workload, while recording the assumptions used.

### Why did you choose this stack?
Next.js provides the UI and API route handlers in one application. Neon supplies PostgreSQL. Prisma manages the data model and queries. Vercel runs the Next.js deployment. This follows the hackathon’s requested stack.

### Why use the unpooled Neon URL?
The project configures Prisma with `DATABASE_URL_UNPOOLED` for direct app queries and migrations. The connection string stays in server-side environment configuration.

### How do you calculate instance count?
Divide request rate by the instance’s capacity multiplied by the 70% target, round up, and enforce at least one instance.

### How do you calculate reserved IaaS?
The code reduces the selected IaaS compute cost by 40%. Storage and transfer stay unchanged.

### How is the recommendation made?
OS-level control forces IaaS. Otherwise, the engine chooses the lowest total among on-demand IaaS, PaaS and SaaS. For deployment, campus-only data selects Private; otherwise it selects Public.

### What does monthly savings mean?
It is the modeled difference in compute charges between a fixed fleet sized for peak demand and a dynamic fleet sized to each hourly demand value, repeated for 30 days.

### How does the backend handle bad input?
Strict Zod schemas validate the request. Invalid JSON or invalid fields get a 400 response, a missing scenario gets 404, and a database outage gets 503.

### How do you know Neon is connected?
The health route executes `SELECT 1` through Prisma. It returns a success or unavailable database status with required hackathon metadata.

### What happens if the database goes down briefly?
The helper retries one listed transient error once after 350 ms. After the second failure the route returns its database error response.

### Why save JSON in the database?
Workload inputs and calculated results have nested, changing structures. JSON keeps the submitted input and corresponding calculation together in a Scenario record. A relational schema could be considered if analytics over individual fields grows.

### What is the main limitation?
The current recommendations are rule-based and intentionally simple. Hybrid and Community are shown as alternatives, but the engine only selects Public or Private. The cost and elasticity models also use simplified assumptions.

### Did you use AI inside the app?
No. ChatGPT helped with the architecture diagram and dashboard layout and color choices. The deployed application does not require an AI API key.

### Does the evaluator need a login?
No CloudWise login exists. The evaluator needs the deployment URL to be accessible. Vercel Deployment Protection should be checked before evaluation.

## 11. Suggested 4-minute demo order

1. Open the Vercel app and briefly show the Dashboard.
2. Open Workload, select a template, and point out the 24 hourly traffic inputs and constraints.
3. Run the estimate, then explain the recommendation and one rate-card cost row.
4. Open Elasticity and explain fixed versus dynamic provisioning and the delay assumption.
5. Save a scenario, revisit it in the scenario list, and point out that Neon stores it.
6. Show the health endpoint or describe its database ping and required JSON fields.
7. Close with the limitations: fictional rates, modeled elasticity, and current deployment access check.

## 12. Safe answers if you do not know

State what the current implementation does, name the source file or rule, and separate implemented behavior from a future improvement. Do not claim that the app runs a real cloud autoscaler, uses live provider pricing, or contains AI/login features.
