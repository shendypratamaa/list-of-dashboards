import { formatMoney, plural } from "@/lib/format";
import type { ProductSales } from "@/lib/sales";

export function ProductBars({ products }: { products: ProductSales[] }) {
  const largest = products[0]?.cents ?? 1;

  return (
    <section aria-labelledby="products-title">
      <h2 id="products-title" className="text-xl font-bold">
        Best sellers
      </h2>
      <ul className="mt-5 space-y-3.5">
        {products.map(({ product, units, cents }) => (
          <li
            key={product}
            className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 sm:grid-cols-[11rem_1fr] sm:items-center"
          >
            <span className="order-1">{product}</span>
            <span className="order-3 col-span-2 flex items-center gap-3 sm:order-2 sm:col-span-1">
              <span className="h-4 rounded-r bg-moss" style={{ width: `${(cents / largest) * 62}%` }} />
              <span className="font-semibold">{formatMoney(cents)}</span>
              <span className="text-sm whitespace-nowrap text-ink-soft">{plural(units, "unit")}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
