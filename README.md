# Store sales dashboard (sample project)

A sales dashboard for a made-up online shop that sells bike bags. The shop, its customers and all numbers are invented. No client code or data is used.

**Live demo:** https://shendypratamaa.github.io/store-sales-dashboard/

## What it shows

- **Sales page:** choose a period and a sales channel. The summary cards, chart, best sellers and channel split update together.
- **Orders page:** see what is waiting, late, on the way and returned. Switch status tabs, search, filter by channel, sort, and export the result as CSV. Open a waiting order, enter a carrier and tracking number, and mark it as shipped.
- **Sidebar:** Sales and Orders work. The other sections are placeholders that show how a full shop admin would be laid out.
- **Phones, tablets and desktops:** the layout adapts, and the sidebar becomes a menu on phones.
- **Loading:** shimmer placeholders have the same size as the loaded page, so nothing jumps. The loading time is simulated in `src/lib/orders-api.ts`, the one place to connect a real API.
- **Light and dark mode:** follows the system setting, with a switch in the header.

Changes stay in memory and reset when you reload the page. There is no backend.

## Built with

Next.js (static export), React, TypeScript, Tailwind CSS, shadcn/ui, Recharts, TanStack Table, React Hook Form, Zod, Vitest and React Testing Library.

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
