import { ArrowRightIcon, ChevronRightIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { daysBetween } from "@/lib/dates";
import { formatMoney, plural } from "@/lib/format";
import { isLate, orderTotal, type Order } from "@/lib/orders";
import { TODAY } from "@/lib/sample-orders";
import { TextSkeleton } from "./text-skeleton";

/** Always covers the whole shop: an order still has to ship when a filter hides its channel. */
export function ShippingQueue({ orders }: { orders: Order[] }) {
  const waiting = orders
    .filter((order) => order.fulfillment.status === "to-ship")
    .sort((a, b) => a.placedOn.localeCompare(b.placedOn));

  return (
    <QueueCard
      title={`${plural(waiting.length, "order")} to ship`}
      action={
        <Link href="/orders/" className={buttonVariants({ className: "w-full" })}>
          Ship orders
          <ArrowRightIcon data-icon="inline-end" />
        </Link>
      }
    >
      <QueueGroup title="Late" orders={waiting.filter((order) => isLate(order, TODAY))} isUrgent />
      <QueueGroup title="On time" orders={waiting.filter((order) => !isLate(order, TODAY))} />
    </QueueCard>
  );
}

const SKELETON_ROWS = 7;

export function ShippingQueueSkeleton() {
  return (
    <QueueCard title={<TextSkeleton>41 orders to ship</TextSkeleton>} action={<Skeleton className="h-8 w-full" />}>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} className="flex h-12 items-center justify-between px-2">
          <TextSkeleton>Dimas Santoso</TextSkeleton>
          <TextSkeleton>Rp 17,249,000</TextSkeleton>
        </div>
      ))}
    </QueueCard>
  );
}

type QueueCardProps = { title: ReactNode; action: ReactNode; children: ReactNode };

/** The list scrolls inside the card, which takes the height of the content beside it. */
function QueueCard({ title, action, children }: QueueCardProps) {
  return (
    <Card className="flex-1">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>All channels, longest wait first</CardDescription>
      </CardHeader>
      <div className="relative min-h-75 flex-1">
        <div className="absolute inset-0 overflow-y-auto overscroll-contain px-2 [scrollbar-width:thin]">{children}</div>
      </div>
      <CardFooter>{action}</CardFooter>
    </Card>
  );
}

type QueueGroupProps = { title: string; orders: Order[]; isUrgent?: boolean };

function QueueGroup({ title, orders, isUrgent }: QueueGroupProps) {
  if (orders.length === 0) return null;
  return (
    <section aria-label={title} className="pb-3">
      <h3 className="sticky top-0 z-1 flex items-center gap-2 bg-card px-2 py-1.5 text-xs font-medium">
        <span aria-hidden className={`size-1.5 rounded-full ${isUrgent ? "bg-destructive" : "bg-muted-foreground"}`} />
        {title}
        <span className="text-muted-foreground tabular-nums">{orders.length}</span>
      </h3>
      <ul>
        {orders.map((order) => {
          const days = daysBetween(order.placedOn, TODAY);
          return (
            <li key={order.id}>
              <Link
                href={`/orders/?search=${order.id}`}
                className="group flex h-12 items-center gap-2 rounded-lg px-2 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{order.customer}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {order.id}, {days === 0 ? "ordered today" : `waiting ${plural(days, "day")}`}
                  </span>
                </span>
                <span className="font-medium tabular-nums">{formatMoney(orderTotal(order))}</span>
                <ChevronRightIcon
                  aria-hidden
                  className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
