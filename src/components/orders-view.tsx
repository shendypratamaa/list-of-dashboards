"use client";

import { CircleCheckIcon, SearchIcon } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useUrlFilter } from "@/hooks/use-url-filter";
import { formatCount, formatMoneyShort } from "@/lib/format";
import {
  CHANNELS,
  filterOrders,
  isLate,
  STATUS_LABELS,
  totalsByStatus,
  type Order,
  type OrderFilter,
  type Shipment,
} from "@/lib/orders";
import { rankProducts } from "@/lib/sales";
import { TODAY } from "@/lib/sample-orders";
import { orderUrlFilter } from "@/lib/url-filter";
import { ExportButton } from "./export-button";
import { FilterSelect } from "./filter-select";
import { LoadError } from "./load-error";
import { OrderPanel, OrderSheet } from "./order-details";
import { useOrders } from "./orders-provider";
import { OrdersTable } from "./orders-table";
import { PageHeader } from "./page-header";
import { PageBody } from "./page-layout";
import { RankedBars, RankedBarsSkeleton } from "./ranked-bars";
import { TextSkeleton } from "./text-skeleton";

const STATUS_TABS: { value: OrderFilter["status"]; label: string }[] = [
  { value: "to-ship", label: STATUS_LABELS["to-ship"] },
  { value: "shipped", label: STATUS_LABELS.shipped },
  { value: "delivered", label: STATUS_LABELS.delivered },
  { value: "returned", label: STATUS_LABELS.returned },
  { value: "all", label: "All" },
];

const CHANNEL_OPTIONS: { value: OrderFilter["channel"]; label: string }[] = [
  { value: "all", label: "All channels" },
  ...CHANNELS.map((channel) => ({ value: channel, label: channel })),
];

export function OrdersView() {
  const { state, retry, ship } = useOrders();

  return (
    <>
      <PageHeader title="Orders" />
      <PageBody>
        {state.status === "loading" && <OrdersSkeleton />}
        {state.status === "failed" && <LoadError onRetry={retry} />}
        {state.status === "ready" && <OrdersContent orders={state.data} ship={ship} />}
      </PageBody>
    </>
  );
}

type OrdersContentProps = { orders: Order[]; ship: (id: string, shipment: Shipment) => void };

function OrdersContent({ orders, ship }: OrdersContentProps) {
  const [filter, setFilter] = useUrlFilter(orderUrlFilter);
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const hasRoomForPanel = useMediaQuery("(min-width: 1400px)");
  const newestFirst = filter.status !== "to-ship";

  const { visible, totals } = useMemo(() => {
    const matching = filterOrders(orders, { ...filter, status: "all" });
    return { visible: filterOrders(matching, filter), totals: totalsByStatus(matching) };
  }, [orders, filter]);

  const late = orders.filter((order) => isLate(order, TODAY)).length;
  const selected = visible.find((order) => order.id === openId) ?? firstInList(visible, newestFirst);

  const shipAndConfirm = (id: string, shipment: Shipment) => {
    ship(id, shipment);
    setNotice(`Order ${id} marked as shipped with ${shipment.carrier}.`);
    setOpenId(null);
  };

  const list = (
    <Card className="min-w-0 gap-0 pb-0">
      <CardHeader className="pb-4">
        <CardTitle>Customer orders</CardTitle>
        <CardDescription>
          {totalsByStatus(orders)["to-ship"].count} to ship, {late} of them late
        </CardDescription>
        <CardAction>
          <ExportButton orders={visible} />
        </CardAction>
      </CardHeader>
      <div className="flex flex-col gap-4 border-b px-4 pb-4">
        <Tabs value={filter.status} onValueChange={(status) => setFilter({ ...filter, status })}>
          <div className="-mx-4 overflow-x-auto px-4">
            <TabsList aria-label="Status">
              {STATUS_TABS.map(({ value, label }) => (
                <TabsTrigger key={value} value={value} className="px-2.5">
                  {label}
                  <Badge variant="secondary" className="px-1.5 tabular-nums">
                    {formatCount(totals[value].count)}
                  </Badge>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-auto sm:max-w-72 sm:flex-1">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Search orders"
              placeholder="Search order, customer or city"
              value={filter.search}
              onChange={(event) => setFilter({ ...filter, search: event.target.value })}
              className="pl-8"
            />
          </div>
          <FilterSelect
            label="Sales channel"
            value={filter.channel}
            options={CHANNEL_OPTIONS}
            onChange={(channel) => setFilter({ ...filter, channel })}
          />
        </div>
      </div>
      <p role="status" className="flex items-center gap-1.5 text-sm not-empty:border-b not-empty:px-4 not-empty:py-3">
        {notice && (
          <>
            <CircleCheckIcon aria-hidden className="size-4 text-emerald-600 dark:text-emerald-400" />
            {notice}
          </>
        )}
      </p>
      {/* The key gives each tab its own first page and its own useful sort order. */}
      <OrdersTable
        key={filter.status}
        orders={visible}
        newestFirst={newestFirst}
        selectedId={hasRoomForPanel ? selected?.id : undefined}
        onOpen={setOpenId}
      />
    </Card>
  );

  if (!hasRoomForPanel) {
    return (
      <>
        {list}
        <ProductTotals orders={visible} status={filter.status} />
        <OrderSheet
          order={orders.find((order) => order.id === openId)}
          onClose={() => setOpenId(null)}
          onShip={shipAndConfirm}
        />
      </>
    );
  }

  return (
    <ListAndPanel
      list={list}
      panel={
        <>
          {selected && <OrderPanel order={selected} onShip={shipAndConfirm} />}
          <ProductTotals orders={visible} status={filter.status} />
        </>
      }
    />
  );
}

/** Matches the first row of the table, so the panel is never empty while the list has orders. */
function firstInList(orders: Order[], newestFirst: boolean): Order | undefined {
  const newestDay = orders.at(-1)?.placedOn;
  return newestFirst ? orders.find((order) => order.placedOn === newestDay) : orders[0];
}

function ListAndPanel({ list, panel }: { list: ReactNode; panel: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-4 min-[1400px]:grid-cols-[minmax(0,1fr)_24rem]">
      {list}
      <div className="flex flex-col gap-4">{panel}</div>
    </div>
  );
}

const PRODUCT_TITLES: Record<OrderFilter["status"], string> = {
  "to-ship": "Products to pack",
  shipped: "Products on the way",
  delivered: "Products delivered",
  returned: "Products returned",
  all: "Products ordered",
};

const PRODUCT_ROWS = 8;
const PRODUCTS_DESCRIPTION = "Units in the orders shown";

function ProductTotals({ orders, status }: { orders: Order[]; status: OrderFilter["status"] }) {
  const products = useMemo(() => rankProducts(orders).sort((a, b) => b.units - a.units), [orders]);

  return (
    <RankedBars
      title={PRODUCT_TITLES[status]}
      description={PRODUCTS_DESCRIPTION}
      rows={products.slice(0, PRODUCT_ROWS).map(({ product, units, amount }) => ({
        name: product,
        detail: formatMoneyShort(amount),
        value: formatCount(units),
        amount: units,
      }))}
    />
  );
}

function OrdersSkeleton() {
  return (
    <>
      <span role="status" className="sr-only">
        Loading orders
      </span>
      <ListAndPanel
        list={
          <Card>
            <CardHeader>
              <CardTitle>Customer orders</CardTitle>
              <CardDescription>
                <TextSkeleton>41 to ship, 6 of them late</TextSkeleton>
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Skeleton className="h-8 w-120 max-w-full" />
              <Skeleton className="h-8 w-96 max-w-full" />
              <Skeleton className="h-190" />
            </CardContent>
          </Card>
        }
        panel={
          <>
            <Skeleton className="h-120 rounded-xl max-[1400px]:hidden" />
            <RankedBarsSkeleton title="Products" description={PRODUCTS_DESCRIPTION} count={PRODUCT_ROWS} />
          </>
        }
      />
    </>
  );
}
