# generative-interfaces

An AI dashboard that changes depending on what you want to see.

The product is Norvane, a dashboard for an invented infrastructure monitoring company with four
years of generated data. So far it has the data, the measures, the question list, the layout
renderer and the Management dashboard: six headline figures, ARR over 48 months, revenue year
against year and by plan and region, and what needs attention. The other departments are not built.
There is no AI, database or login yet. The build downloads the typeface once and the app serves it
itself.

## Run

Node 24 or newer.

```sh
npm ci
npm run dev
```

Open http://localhost:3000.

## Check

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

## More

- [Product: company, story and next task](docs/product.md)
- [Questions the dashboard will answer](docs/questions.md)
- [Working in this repository](AGENTS.md)
