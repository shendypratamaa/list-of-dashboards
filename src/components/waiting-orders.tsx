import Link from "next/link";
import { daysBetween } from "@/lib/dates";
import { formatMoney, plural } from "@/lib/format";
import { orderTotal, type Order } from "@/lib/orders";
import { TODAY } from "@/lib/sample-orders";

const SHOWN = 6;

/** Always covers the whole shop: an order still has to ship when a filter hides its channel. */
export function WaitingOrders({ orders }: { orders: Order[] }) {
  const waiting = orders
    .filter((order) => order.fulfillment.status === "to-ship")
    .sort((a, b) => a.placedOn.localeCompare(b.placedOn));

  return (
    <section aria-labelledby="waiting-title" className="self-start rounded-lg bg-white p-6">
      <h2 id="waiting-title" className="text-xl font-bold">
        {plural(waiting.length, "order")} to ship
      </h2>
      <p className="mt-1 text-ink-soft">All channels, longest wait first.</p>
      <ul className="mt-4 divide-y divide-line">
        {waiting.slice(0, SHOWN).map((order) => {
          const days = daysBetween(order.placedOn, TODAY);
          return (
            <li key={order.id} className="flex justify-between gap-4 py-3">
              <span>
                {order.customer}
                <span className="block text-sm text-ink-soft">
                  {order.id}, {order.city}
                </span>
              </span>
              <span className="text-right">
                {formatMoney(orderTotal(order))}
                <span className={`block text-sm ${days >= 3 ? "font-semibold text-alert" : "text-ink-soft"}`}>
                  {days === 0 ? "Ordered today" : `Waiting ${plural(days, "day")}`}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <Link
        href="/orders/"
        className="mt-4 block rounded bg-pine px-4 py-2.5 text-center font-semibold text-white hover:bg-ink"
      >
        Ship orders
      </Link>
    </section>
  );
}
