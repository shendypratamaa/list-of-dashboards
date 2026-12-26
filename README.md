# List of dashboards

Sample dashboards by Shendy Pratama. More will be added.

| Dashboard | What it is for |
|---|---|
| [Store sales](https://shendypratamaa.github.io/list-of-dashboards/) | Sales trends and the orders that must ship today |
| [Orders](https://shendypratamaa.github.io/list-of-dashboards/orders/) | Finding, exporting and shipping orders |
| [Analytics](https://shendypratamaa.github.io/list-of-dashboards/analytics/) | Website visitors and their path to an order |
| [Andon monitoring](https://shendypratamaa.github.io/list-of-dashboards/andon/) | Live status of production lines and calls for help |

They show a made-up Indonesian reseller of Apple products, from its shop and website to its repair workshop. The product names are real. The company, its customers, the prices and all numbers are invented. This project is not affiliated with Apple. No client code or data is used.

## What they show

- **Store sales:** choose a period and a channel. The cards with their trend lines, chart, recent orders, fulfillment, channels, products and cities update together. The queue lists late orders first and opens each one on the Orders page.
- **Orders:** a list with the chosen order beside it. Status tabs, search, channel filter, sorting and CSV export. Enter a carrier and tracking number to ship an order, and the next one opens.
- **Analytics:** a greeting with the main change and a device donut, then one large chart. Click a number in its header (visitors, page views, bounce rate, average visit) to chart it. Below it: the steps to an order, the busiest weekday, top pages and audience.
- **Andon monitoring:** a wall board. Open calls with live timers on the left, the state of every line and station on the right. Respond to a call and resolve it to start the line again, or simulate a new call.
- **Loading and errors:** shimmer placeholders while data loads, and "Try again" when it fails. Add `?simulate=error` to the address to see the error.
- **Shareable filters:** filters are kept in the address, so a reload or a shared link shows the same view.
- **Light and dark mode, phones to large monitors.**

Changes stay in memory and reset when you reload the page. There is no backend: `src/lib/api.ts` simulates the requests and is the one place to connect a real API.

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
