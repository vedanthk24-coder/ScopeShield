# ScopeShield

**Stop doing free extra work.** Solo accountants and bookkeepers can price requests outside a monthly plan, get client approval before starting, and see the value of approved work.

## Run locally

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. No environment variables or account needed. Run `npm test` for the domain tests and `npm run build` for a type check and production build.

## Try the demo

Choose **Log extra request**, Willow & Pine, then Extra payroll run. Keep the $75 price, continue, simulate sending and preview the approval link. Approve and return Home. Recovered work rises from $1,230 to $1,305. Report shows the same total and lets you copy each client's summary.

Included work adds $0. Needs quote saves a request you can reopen and price later. Waiting work counts toward the pending amount until the client decides. Recovered means the value of approved or billed work, counted once in the local month the request was logged. It does not measure cash collected.

All seven clients are fictional. Use only fake prices. Work descriptions and optional notes use preset choices to keep sensitive information out. Links simulate the client view in this tab only. Refreshing resets the in-memory data. Never use these demo links with real clients.

## Roadmap

1. **Free demo (here)** — React, TypeScript and Vite, with an in-memory repository in `data.ts`. No signup.
2. **Free 30-day trial (planned)** — accounts, saved client plans and requests, real approval emails. Replace the demo repository with an authenticated API and enforce account isolation and single-use approval links on the server.
3. **Paid (hypothesis)** — after the demo and trial, a flat ScopeShield subscription at $19/month founding or $29/month regular, cancel anytime. Client plans in the demo show fees clients pay their accountant.

No real authentication, database, messaging, billing, payments, accounting integrations, AI features, uploads or teams are implemented.
