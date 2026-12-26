"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { CircleCheckIcon, SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useUrlFilter } from "@/hooks/use-url-filter";
import { formatMoney } from "@/lib/format";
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
import { rankCities, rankProducts } from "@/lib/sales";
import { TODAY } from "@/lib/sample-orders";
import { orderUrlFilter } from "@/lib/url-filter";
import { ExportButton } from "./export-button";
import { FilterSelect } from "./filter-select";
import { LoadError } from "./load-error";
import { OrderSheet } from "./order-sheet";
import { MetricStrip } from "./metric-strip";
import { useOrders } from "./orders-provider";
import { PageBody, RailLayout } from "./page-layout";
import { RankedBars } from "./ranked-bars";
import { OrdersSkeleton, RAIL_ROWS } from "./orders-skeleton";
import { OrdersTable } from "./orders-table";
import { PageHeader } from "./page-header";

const STATUSES: OrderFilter["status"][] = ["to-ship", "shipped", "delivered", "returned", "all"];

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
        {state.status === "ready" && <OrdersContent orders={state.orders} ship={ship} />}
      </PageBody>
    </>
  );
}

type OrdersContentProps = { orders: Order[]; ship: (id: string, shipment: Shipment) => void };

function OrdersContent({ orders, ship }: OrdersContentProps) {
  const [filter, setFilter] = useUrlFilter(orderUrlFilter);
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const { visible, metrics } = useMemo(() => {
    const matching = filterOrders(orders, { ...filter, status: "all" });
    return { visible: filterOrders(matching, filter), metrics: statusMetrics(matching) };
  }, [orders, filter]);

  return (
    <RailLayout rail={<OrdersRail orders={visible} status={filter.status} />}>
      <TabsPrimitive.Root
        value={filter.status}
        onValueChange={(status: OrderFilter["status"]) => setFilter({ ...filter, status })}
      >
        <Card className="py-0">
          <MetricStrip label="Status" metrics={metrics} />
        </Card>
      </TabsPrimitive.Root>

      <Card className="flex-1 gap-0 py-0">
        <div className="flex flex-wrap items-center gap-2 border-b p-4">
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
          <div className="ml-auto">
            <ExportButton orders={visible} />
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
        <OrdersTable key={filter.status} orders={visible} newestFirst={filter.status !== "to-ship"} onOpen={setOpenId} />
      </Card>

      <OrderSheet
        order={orders.find((order) => order.id === openId)}
        onClose={() => setOpenId(null)}
        onShip={(id, shipment) => {
          ship(id, shipment);
          setNotice(`Order ${id} marked as shipped with ${shipment.carrier}.`);
          setOpenId(null);
        }}
      />
    </RailLayout>
  );
}

const PRODUCT_TITLES: Record<OrderFilter["status"], string> = {
  "to-ship": "Products to pack",
  shipped: "Products on the way",
  delivered: "Products delivered",
  returned: "Products returned",
  all: "Products ordered",
};

function OrdersRail({ orders, status }: { orders: Order[]; status: OrderFilter["status"] }) {
  const { products, cities } = useMemo(
    () => ({
      products: rankProducts(orders).sort((a, b) => b.units - a.units),
      cities: rankCities(orders).sort((a, b) => b.orderCount - a.orderCount),
    }),
    [orders],
  );

  return (
    <>
      <RankedBars
        title={PRODUCT_TITLES[status]}
        description="Units in the orders shown"
        className="flex-1"
        rows={products.slice(0, RAIL_ROWS).map(({ product, units, cents }) => ({
          name: product,
          detail: formatMoney(cents),
          value: units.toLocaleString("en-US"),
          amount: units,
        }))}
      />
      <RankedBars
        title="Cities"
        description="Orders per city"
        className="flex-1"
        rows={cities.slice(0, RAIL_ROWS).map(({ city, orderCount, cents }) => ({
          name: city,
          detail: formatMoney(cents),
          value: orderCount.toLocaleString("en-US"),
          amount: orderCount,
        }))}
      />
    </>
  );
}

function statusMetrics(orders: Order[]) {
  const totals = totalsByStatus(orders);
  const lateCount = orders.filter((order) => isLate(order, TODAY)).length;
  return STATUSES.map((value) => ({
    value,
    label: value === "all" ? "All" : STATUS_LABELS[value],
    number: totals[value].count.toLocaleString("en-US"),
    badge: value === "to-ship" && lateCount > 0 && <Badge variant="destructive">{lateCount} late</Badge>,
    note: `${formatMoney(totals[value].cents)} in orders`,
  }));
}
