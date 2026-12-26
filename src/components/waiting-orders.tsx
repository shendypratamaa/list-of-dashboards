import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { daysBetween } from "@/lib/dates";
import { formatMoney, plural } from "@/lib/format";
import { isLate, orderTotal, type Order } from "@/lib/orders";
import { TODAY } from "@/lib/sample-orders";

const SHOWN = 8;

/** Always covers the whole shop: an order still has to ship when a filter hides its channel. */
export function WaitingOrders({ orders }: { orders: Order[] }) {
  const waiting = orders
    .filter((order) => order.fulfillment.status === "to-ship")
    .sort((a, b) => a.placedOn.localeCompare(b.placedOn));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{plural(waiting.length, "order")} to ship</CardTitle>
        <CardDescription>All channels, longest wait first</CardDescription>
        <CardAction>
          <Link href="/orders/" className={buttonVariants({ size: "sm" })}>
            Ship orders
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {waiting.slice(0, SHOWN).map((order) => {
            const days = daysBetween(order.placedOn, TODAY);
            return (
              <li key={order.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{order.customer}</span>
                  <span className="text-xs text-muted-foreground">
                    {order.id}, {order.city}
                  </span>
                </span>
                <Badge variant={isLate(order, TODAY) ? "destructive" : "secondary"} className="ml-auto">
                  {days === 0 ? "Today" : `Waiting ${plural(days, "day")}`}
                </Badge>
                <span className="w-14 text-right font-medium tabular-nums">{formatMoney(orderTotal(order))}</span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
