# mias-website-v3

Mia's personal site and kitchen lab, including a recipe cost calculator.
React + TypeScript frontend, Node.js serverless backend, hosted on Vercel.

- **Live site:** https://miafroehlinggallier.com
- **Repo:** https://github.com/miafg/mias-website-v3
- **Vercel project:** https://vercel.com/mia-328e/mias-website-v3

---

## Hosting and deployment

### Where it's hosted

| Piece                 | Where                                                                                    |
| --------------------- | ---------------------------------------------------------------------------------------- |
| Website (React build) | Vercel, served from `dist/` after `npm run build`                                        |
| Backend (`/api/*`)    | Vercel serverless functions (Node.js), one per file in `api/`                            |
| Secrets (API keys)    | Vercel → Project → **Settings → Environment Variables** (never in the repo)              |
| Domain                | Registered and DNS-managed in **AWS Route 53**                                           |
| DNS records           | Apex `A` record and `www` `CNAME` pointing to Vercel (values from Vercel's Domains page) |
| HTTPS                 | Certificates issued and renewed automatically by Vercel                                  |

Vercel reads its build settings from `vercel.json` (Vite framework, `npm run build`, output in
`dist/`, and a rewrite so React Router handles every non-`/api` path).

### How to deploy

Deploys happen automatically from GitHub; there is no manual deploy step. There are two
long-lived branches:

| Branch    | Deploys to                                                                   |
| --------- | ---------------------------------------------------------------------------- |
| `main`    | **Production**: miafroehlinggallier.com                                      |
| `develop` | **Staging preview**: https://mias-website-v3-git-develop-mia-328e.vercel.app |

1. **Create a branch from `develop`** and push your changes.
2. **Open a pull request into `develop`.** Vercel builds a **preview deployment** for the PR
   and posts its link there. Check your change on that link.
3. **Merge the PR into `develop`.** The staging preview updates with everything merged so far.
4. **To release,** open a pull request from `develop` into `main` and merge it. Vercel deploys
   to production, usually within a minute or two.

Preview links are private by default, so log in to Vercel to view them.

To **roll back**, open the Vercel project → **Deployments**, pick an earlier production
deployment, and choose **Promote to Production** (or revert the commit on `main`).

### Environment variables

Set these in Vercel for both **Production** and **Preview**. A change only takes effect on the
next deployment, so redeploy after editing them.

| Name                                        | Used for                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `OPEN_AI_API_KEY` (or `ANTHROPIC_API_KEY`)  | Reading recipe text into ingredients. Set one.                                                          |
| `OPEN_AI_MODEL` / `ANTHROPIC_MODEL`         | Optional. Overrides the default (cheapest) model.                                                       |
| `KROGER_ACCOUNT_ID`, `KROGER_CLIENT_SECRET` | Kroger app Client ID and Client Secret, for store and product prices. The app needs the Products scope. |

To check a deployment's configuration, open `<deployment-url>/api/health`. It reports which
AI provider is configured and whether Kroger is set up, never the secret values.

### API endpoints

All server code lives in `backend/`; each file in `api/` is a thin entry point.

| Endpoint                                                        | What it does                                                                                                                                                                   |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /api/health`                                               | Which services are configured (never the secret values)                                                                                                                        |
| `POST /api/parse-recipe`                                        | Body `{ "recipeText": "..." }`. Returns combined ingredients with amounts, units, estimated grams and a grocery search term. Uses OpenAI (or Claude) with a strict JSON schema |
| `GET /api/ingredient-weights`                                   | The King Arthur ingredient weight chart used by the calculator and the weights page. Cached for a day                                                                          |
| `GET /api/kroger/stores?zipCode=48201`                          | Kroger stores near a ZIP code. Cached for a day                                                                                                                                |
| `GET /api/kroger/products?searchTerm=flour&locationId=01800123` | Up to 10 products and prices at one store, priced items first, sale price when on sale. Cached for an hour                                                                     |

**Ingredient weights** (`backend/src/config/ingredientWeights.ts`): a fixed dictionary of cup,
tablespoon and teaspoon weights from the
[King Arthur Baking Ingredient Weight Chart](https://www.kingarthurbaking.com/learn/ingredient-weight-chart),
checked on 2026-12-16 and pinned by `backend/tests/ingredientWeights.test.ts`. When an ingredient
matches, its weight replaces the AI's estimate (on the server for pasted recipes, in the browser
for hand-added rows); anything not on the chart (cardamom, for example) keeps the AI estimate.
`GET /api/ingredient-weights` serves the dictionary to the `/tools/ingredient-weights` page.

**Non-food products are filtered out** on the server (`backend/src/config/productFilters.ts`):
anything Kroger files under a non-food category or department (beauty, household, pet, pharmacy…)
or whose name contains words like "body wash" or "supplement". Products without category data are
kept unless their name matches.

**How the calculator picks a Kroger product** (`frontend/src/lib/krogerProductSelection.ts`):

1. Only products that _are_ the ingredient are listed: the ingredient's words must appear in the
   main part of the name, before any "with" ("Slices with Cardamom" is cheese), and the name can't
   be "flavored" or "scented" with it. Plurals match ("eggs" = "egg"). If nothing qualifies, it
   falls back to products that mention the ingredient, then to everything.
2. The dropdown is sorted cheapest-for-this-recipe first (price per unit used, not shelf price).
3. A brand named in the recipe wins; otherwise the first (cheapest) product is chosen.

Matching words live in `frontend/src/constants/productMatching.ts`. Users can switch products on
any row.

Safeguards: recipes are capped at 8,000 characters; each visitor gets 20 recipe reads and 400 Kroger
lookups per hour (best-effort, per server instance); errors return friendly messages and never
expose upstream details. Limits and timeouts live in `backend/src/config/constants.ts`, and
user-facing error text in `backend/src/config/messages.ts`.

---

## Running locally

### Prerequisites

- **Node.js 20 or newer** (`node --version`)
- **npm** (comes with Node)
- **Vercel CLI** for running the backend locally: `npm install --global vercel`
- Access to the Vercel project, or your own API keys (see step 3)

### Setup

```bash
# 1. Clone and install
git clone https://github.com/miafg/mias-website-v3.git
cd mias-website-v3
npm install

# 2. Link your local copy to the Vercel project (one time; opens a browser to log in)
vercel link

# 3. Get environment variables, either:
vercel env pull .env.local        # a) pull them from Vercel (needs project access), or
cp .env.example .env.local        # b) copy the template and fill in your own keys
```

`.env.local` is git-ignored. Never commit it.

### Run the site

```bash
vercel dev
```

Opens the full app, frontend and `/api` functions together, at http://localhost:3000.
Code changes reload automatically.

**Frontend only:** `npm run dev` starts just the Vite dev server (http://localhost:5173). It
forwards `/api` requests to `vercel dev` on port 3000, so run both if you need the backend.

**Production build locally:** `npm run build && npm run preview` builds into `dist/` and serves
it, to check the exact output Vercel will deploy (frontend only).

### Tests and checks

```bash
npm run check          # everything: typecheck, lint, formatting, tests, server load check
npm test               # unit tests once
npx vitest             # unit tests in watch mode while you work
npm run lint           # ESLint only
npm run format         # auto-fix formatting with Prettier
```

Tests live next to the code they cover (`backend/tests/`, `frontend/src/**/*.test.ts`) and
never call the real OpenAI, Anthropic or Kroger APIs, so they're free and work offline.

Run `npm run check` before opening a pull request.

---

## Project structure

```
api/        Vercel entry points only. Each file is a thin pointer into backend/.
backend/    Server code: config, handlers, services (AI, Kroger), middleware.
frontend/   React app: pages, components, hooks, lib, constants, styles.
shared/     Types used by both frontend and backend.
assets/     Static files served from the site root (logo, images, favicon).
```

All colors, fonts and sizes live in `frontend/src/styles/tokens.css`. Change a value there and
it updates across the site.

## Code conventions

- **Descriptive names.** Every variable and function name says what it holds or does
  (`getConfiguredAiProvider`, `rootElement`), not abbreviations (`env`, `has`, `el`).
- **No explanatory comments.** File, function and variable names should explain the code on their
  own. If something needs a comment to be understood, rename it instead. Design notes and
  how-tos belong in this README, not in code.
- **Reuse helpers instead of redefining them.** Search for an existing helper before writing
  a new one, and never shadow or duplicate one.
- **Only extract a helper when it earns it.** A one-line piece of logic used in one place stays
  inline. Extract when it's reused or when it needs a name to be understood.
- **Server imports end in `.js`.** Vercel runs `api/` and `backend/` as Node ES modules, which
  need the file ending on relative imports (`'../config/env.js'`). `tsconfig.server.json` enforces
  this, and `npm run verify:server` loads every compiled function in Node to prove it.
- **Constants in their own files** (`backend/src/config/constants.ts`, `frontend/src/constants/`).
