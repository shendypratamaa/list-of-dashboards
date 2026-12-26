import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPercent, plural } from "@/lib/format";
import { isLate, STATUS_LABELS, totalsByStatus, type Order, type OrderStatus } from "@/lib/orders";
import { TODAY } from "@/lib/sample-orders";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./status-badge";
import { TextSkeleton } from "./text-skeleton";

const TITLE = "Fulfillment";
const STATUSES = Object.keys(STATUS_LABELS) as OrderStatus[];
const SEGMENTS = 24;

/** How far the orders placed in the chosen period have come. */
export function FulfillmentCard({ orders }: { orders: Order[] }) {
  const totals = totalsByStatus(orders);
  const late = orders.filter((order) => isLate(order, TODAY)).length;

  return (
    <FulfillmentFrame description={`${plural(orders.length, "order")} placed in this period`}>
      <ul aria-label={TITLE} className="flex flex-1 flex-col justify-between gap-5">
        {STATUSES.map((status) => {
          const { count } = totals[status];
          const share = count / Math.max(1, orders.length);
          return (
            <li key={status} className="grid gap-2">
              <span className="flex items-center gap-2">
                <StatusBadge status={status} />
                {status === "to-ship" && late > 0 && (
                  <span className="text-xs font-medium text-destructive">{late} late</span>
                )}
                <span className="ml-auto font-medium tabular-nums">{count}</span>
                <span className="w-9 text-right text-muted-foreground tabular-nums">{formatPercent(share)}</span>
              </span>
              <SegmentedBar share={share} />
            </li>
          );
        })}
      </ul>
    </FulfillmentFrame>
  );
}

/** Any share above zero fills at least one segment, so a small group stays visible. */
function SegmentedBar({ share }: { share: number }) {
  const filled = share === 0 ? 0 : Math.max(1, Math.round(share * SEGMENTS));
  return (
    <span aria-hidden className="flex gap-0.5">
      {Array.from({ length: SEGMENTS }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-4 flex-1 rounded-[2px] transition-colors duration-300 motion-reduce:transition-none",
            index < filled ? "bg-chart-1" : "bg-muted",
          )}
        />
      ))}
    </span>
  );
}

export function FulfillmentSkeleton() {
  return (
    <FulfillmentFrame description={<TextSkeleton>356 orders placed in this period</TextSkeleton>}>
      <div className="flex flex-1 flex-col justify-between gap-5">
        {STATUSES.map((status) => (
          <div key={status} className="grid gap-2">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-4" />
          </div>
        ))}
      </div>
    </FulfillmentFrame>
  );
}

function FulfillmentFrame({ description, children }: { description: ReactNode; children: ReactNode }) {
  return (
    <Card className="flex-1">
      <CardHeader>
        <CardTitle>{TITLE}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">{children}</CardContent>
    </Card>
  );
}
