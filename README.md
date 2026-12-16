# mias-website-v3

Mia's personal site and kitchen lab, including a recipe cost calculator.
React + TypeScript frontend, Node.js serverless backend, hosted on Vercel.

## Structure

```
api/        Vercel entry points only. Each file is a thin pointer into backend/.
backend/    Server code: config, handlers, services (AI, Kroger), middleware.
frontend/   React app: pages, components, hooks, lib, constants, styles.
shared/     Types used by both frontend and backend.
assets/     Static files served from the site root (logo, images, favicon).
```

All colors, fonts and sizes live in `frontend/src/styles/tokens.css`.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in keys (never commit this file)
npx vercel dev               # site + /api functions at http://localhost:3000
```

`npm run dev` serves only the frontend (Vite) and proxies `/api` to `vercel dev` on port 3000.

## Checks

```bash
npm run check   # typecheck, lint, formatting, tests
npm run build   # production build into dist/
```

## Environment variables (set in Vercel → Settings → Environment Variables)

| Name                                       | Used for                                               |
| ------------------------------------------ | ------------------------------------------------------ |
| `OPENAI_API_KEY` or `ANTHROPIC_API_KEY`    | Reading recipes into ingredients                       |
| `OPENAI_MODEL` / `ANTHROPIC_MODEL`         | Optional model override (defaults to the cheapest)     |
| `KROGER_CLIENT_ID`, `KROGER_CLIENT_SECRET` | Kroger store and product prices (needs Products scope) |

`GET /api/health` reports which of these are configured (never their values).

## Deploys

Every pull request gets a Vercel preview link. Merging to `main` deploys to
miafroehlinggallier.com.
