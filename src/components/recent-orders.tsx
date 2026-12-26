"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDay, formatMoney } from "@/lib/format";
import { orderTotal, STATUS_LABELS, type Order, type OrderFilter, type OrderStatus } from "@/lib/orders";
import { ordersHref } from "@/lib/url-filter";
import { cn } from "@/lib/utils";
import { FilterSelect } from "./filter-select";
import { CustomerCell, ItemsCell } from "./order-cells";
import { StatusBadge } from "./status-badge";

const TITLE = "Recent orders";
const ROWS = 6;

const STATUS_OPTIONS: { value: OrderFilter["status"]; label: string }[] = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(STATUS_LABELS) as OrderStatus[]).map((status) => ({ value: status, label: STATUS_LABELS[status] })),
];

/** Expects the newest order first. */
export function RecentOrders({ orders, channel }: { orders: Order[]; channel: OrderFilter["channel"] }) {
  const [status, setStatus] = useState<OrderFilter["status"]>("all");
  const recent = orders.filter((order) => status === "all" || order.fulfillment.status === status).slice(0, ROWS);

  return (
    <RecentOrdersFrame
      action={
        <>
          <FilterSelect label="Order status" value={status} options={STATUS_OPTIONS} onChange={setStatus} />
          <Link href={ordersHref({ status, channel })} className={cn(buttonVariants({ variant: "outline" }))}>
            View all
            <ArrowRightIcon data-icon="inline-end" />
          </Link>
        </>
      }
    >
      {recent.length === 0 ? (
        <p className="flex flex-1 items-center justify-center p-10 text-center text-muted-foreground">
          No orders with this status in this period.
        </p>
      ) : (
        <Table aria-label={TITLE}>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="pl-4">Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden @3xl/main:table-cell">Items</TableHead>
              <TableHead className="hidden @xl/main:table-cell">Date</TableHead>
              <TableHead className="hidden @xl/main:table-cell">Status</TableHead>
              <TableHead className="pr-4 text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recent.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="pl-4">
                  <Link
                    href={ordersHref({ status: "all", search: order.id })}
                    aria-label={`Open order ${order.id}`}
                    className="font-medium underline underline-offset-4"
                  >
                    {order.id}
                  </Link>
                </TableCell>
                <TableCell>
                  <CustomerCell order={order} />
                </TableCell>
                <TableCell className="hidden @3xl/main:table-cell">
                  <ItemsCell order={order} />
                </TableCell>
                <TableCell className="hidden @xl/main:table-cell">{formatDay(order.placedOn)}</TableCell>
                <TableCell className="hidden @xl/main:table-cell">
                  <StatusBadge status={order.fulfillment.status} />
                </TableCell>
                <TableCell className="pr-4 text-right font-medium tabular-nums">
                  {formatMoney(orderTotal(order))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </RecentOrdersFrame>
  );
}

export function RecentOrdersSkeleton() {
  return (
    <RecentOrdersFrame action={<Skeleton className="h-8 w-52" />}>
      <div className="grid gap-4 px-4 pb-4">
        {Array.from({ length: ROWS }, (_, index) => (
          <Skeleton key={index} className="h-10" />
        ))}
      </div>
    </RecentOrdersFrame>
  );
}

function RecentOrdersFrame({ action, children }: { action: ReactNode; children: ReactNode }) {
  return (
    <Card className="flex-1 pb-0">
      <CardHeader>
        <CardTitle>{TITLE}</CardTitle>
        <CardDescription>Newest first</CardDescription>
        <CardAction className="flex flex-wrap justify-end gap-2">{action}</CardAction>
      </CardHeader>
      {children}
    </Card>
  );
}
