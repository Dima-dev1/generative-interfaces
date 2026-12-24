# AGENTS.md

## Purpose

Norvane is a dashboard for an invented infrastructure monitoring company. A screen is data (a
layout) drawn by one renderer, so that it can change with what the reader wants to see. The company,
its story and the next task are in `docs/product.md`.

## Layout

| Path             | Content                                                       |
| ---------------- | ------------------------------------------------------------- |
| `src/app/`       | Next.js App Router pages and global styles                    |
| `src/dashboard/` | Layout types, block and source registry, renderer, blocks     |
| `src/data/`      | Data types, the committed data set (`generated/`), data tests |
| `src/metrics/`   | Measures computed from the data set                           |
| `src/questions/` | The question list; `docs/questions.md` must match it          |
| `scripts/`       | Seeded data generator                                         |
| `docs/`          | Product notes and questions                                   |
| `next.config.ts` | Security headers                                              |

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
- A new block type or data source goes into `src/dashboard/registry.tsx`. Look up registry keys with
  `Object.hasOwn`.
- Money is whole GBP, ratios are fractions, financial years run December to November.

## Rules

- English only.
- Small files and no unused code. Comment only where the reason is not obvious.
- Keep the security headers. No secrets, no tracking, nothing loaded from another origin.
- Few packages: add one only when there is no reasonable way without it.
