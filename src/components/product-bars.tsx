import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney, plural } from "@/lib/format";
import type { ProductSales } from "@/lib/sales";
import { ShareBar } from "./share-bar";

const SHOWN = 5;

export function ProductBars({ products }: { products: ProductSales[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Best sellers</CardTitle>
        <CardDescription>Top {SHOWN} products by sales</CardDescription>
      </CardHeader>
      <CardContent>
        <ul aria-label="Best sellers" className="grid gap-4">
          {products.slice(0, SHOWN).map(({ product, units, cents }) => (
            <ShareBar
              key={product}
              name={product}
              detail={plural(units, "unit")}
              value={formatMoney(cents)}
              ratio={cents / products[0].cents}
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
