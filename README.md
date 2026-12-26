# Store sales dashboard (sample project)

A sales dashboard for a made-up online shop that sells bike bags. The shop, its customers and all numbers are invented. No client code or data is used.

**Live demo:** https://shendypratamaa.github.io/store-sales-dashboard/

## What it shows

- **Sales page:** choose a period and a sales channel inside the summary sentence. The chart, best sellers and channel split update together.
- **Orders page:** filter by status, search, sort and page through orders. Open a waiting order, enter a carrier and tracking number, and mark it as shipped.
- **Phones, tablets and desktops:** the layout adapts, and the chart works with touch and arrow keys.

Changes stay in memory and reset when you reload the page. There is no backend.

## Built with

Next.js (static export), React, TypeScript, Tailwind CSS, TanStack Table, React Hook Form, Zod, Vitest and React Testing Library. The chart is plain SVG.

## Run it

```sh
npm install
npm run dev
```

Open http://localhost:3000.

| Command | Result |
|---|---|
| `npm test` | Runs the tests |
| `npm run typecheck` | Checks the types |
| `npm run lint` | Checks the code style |
| `npm run build` | Writes the static site to `out/` |

To publish to GitHub Pages, run `npm run deploy`. It builds the site and pushes it to the `gh-pages` branch.
