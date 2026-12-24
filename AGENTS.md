# AGENTS.md

## Purpose

Emberly is a made-up coffee company that you explore by asking. A screen is data (a scene) drawn
by one stage. The company and the screens are described in `docs/product.md`.

## Layout

| Path             | Content                                                   |
| ---------------- | --------------------------------------------------------- |
| `src/app/`       | Next.js App Router pages and global styles                |
| `src/contracts/` | Shared types: scene, data, AI reply                       |
| `src/data/`      | The committed data set (`generated/`) and data tests      |
| `src/model/`     | Pure calculations (stock days, money); browser may run it |
| `scripts/`       | Company facts and the seeded data generator               |
| `docs/`          | Product notes                                             |
| `next.config.ts` | Security headers                                          |

## Commands

Node 24 or newer.

- `npm ci` installs.
- `npm run lint` runs ESLint and the Prettier check.
- `npm run typecheck` checks types.
- `npm test` runs all tests.
- `npm run build` builds for production.
- `npm run dev` starts the dev server on port 3000.
- `npm run generate` rewrites `src/data/generated/`. Never edit those files by hand.

## Data and screens

- `src/data` is server only. A file marked `'use client'` must not import it, directly or indirectly;
  a test checks this.
- Look up registry keys with `Object.hasOwn`.
- Money is GBP: millions with one decimal, thousands under a million (`src/model/money.ts`).
  Financial years run December to November.

## Rules

- English only.
- Small files and no unused code. Comment only where the reason is not obvious.
- Keep the security headers. No secrets, no tracking, nothing loaded from another origin.
- Few packages: add one only when there is no reasonable way without it.
