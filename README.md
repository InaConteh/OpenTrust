# OpenTrust — Social Commerce & Finance Engine

Offline-first **Next.js PWA** + **Convex** backend for Sierra Leone: mobile-money float (10 days), DeFi-subsidized checkout (−5%), BNPL footprint (SLE 250–750), device PAYG, Valmo logistics bidding, Ollama/Krio assistant, and BharatMLStack-style scoring hooks.

## Prerequisites

- Node.js 20+ and npm (install from [nodejs.org](https://nodejs.org/) if needed).
- A [Convex](https://www.convex.dev/) account for the reactive backend.
- Optional: [Ollama](https://ollama.com/) with e.g. `ollama pull mistral` for the local LLM assistant.

## Setup

```bash
cd OpenTrust
npm install
npx convex dev
```

Copy `.env.local.example` to `.env.local` and set `NEXT_PUBLIC_CONVEX_URL` to the URL printed by `npx convex dev`.

Optional LLM variables:

- `OLLAMA_HOST` (default `http://127.0.0.1:11434`)
- `OLLAMA_MODEL` (default `mistral`)

Run the web app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Product docs

- `Technical.md` — stack, integrations, staged MOSIP, float cycle.
- `productRequirement.md` — PRD: four layers, personas, UI surfaces.

Cursor skills (project-local) reference these files:

- `.cursor/skills/technical-md`
- `.cursor/skills/product-requirement-md`

## Flows (stubbed where noted)

| Flow | Route |
|------|--------|
| Phone + SMS OTP (dev code `000000`) | `/login` |
| Marketplace + Canvas share cards | `/marketplace` |
| Smart checkout + mock National Payment Switch | `/checkout` |
| BNPL footprint + NIN deep hook | `/credit` |
| Device PAYG + lock toggle | `/device` |
| Admin float + Valmo + underwriting | `/admin`, `/admin/valmo`, `/admin/underwriting` |

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run convex:dev` | Convex dev (same as `npx convex dev`) |

## Licence

See `LICENSE`.
