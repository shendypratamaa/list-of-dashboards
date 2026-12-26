"use client";

import { CircleCheckIcon, SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatMoney } from "@/lib/format";
import {
  CHANNELS,
  countByStatus,
  filterOrders,
  LATE_AFTER_DAYS,
  STATUS_LABELS,
  summarizeWorkload,
  type Order,
  type OrderFilter,
  type Shipment,
} from "@/lib/orders";
import { TODAY } from "@/lib/sample-orders";
import { ExportButton } from "./export-button";
import { FilterSelect } from "./filter-select";
import { OrderSheet } from "./order-sheet";
import { useOrders } from "./orders-provider";
import { OrdersSkeleton } from "./orders-skeleton";
import { OrdersTable } from "./orders-table";
import { PageHeader } from "./page-header";
import { StatCard } from "./stat-card";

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
  const { orders, ship } = useOrders();

  return (
    <>
      <PageHeader title="Orders" />
      <div className="p-4 lg:p-6">{orders ? <OrdersContent orders={orders} ship={ship} /> : <OrdersSkeleton />}</div>
    </>
  );
}

type OrdersContentProps = { orders: Order[]; ship: (id: string, shipment: Shipment) => void };

function OrdersContent({ orders, ship }: OrdersContentProps) {
  const [filter, setFilter] = useState<OrderFilter>({ status: "to-ship", channel: "all", search: "" });
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const workload = useMemo(() => summarizeWorkload(orders, TODAY), [orders]);
  const { visible, counts } = useMemo(() => {
    const matching = filterOrders(orders, { ...filter, status: "all" });
    return { visible: filterOrders(matching, filter), counts: countByStatus(matching) };
  }, [orders, filter]);

  return (
    <div className="grid animate-in grid-cols-1 gap-4 duration-300 fade-in-0">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="To ship"
          value={String(workload.toShip.count)}
          note={`${formatMoney(workload.toShip.cents)} in orders`}
        />
        <StatCard label="Late" value={String(workload.lateCount)} note={`Waiting ${LATE_AFTER_DAYS}+ days`} />
        <StatCard
          label="On the way"
          value={String(workload.onTheWay.count)}
          note={`${formatMoney(workload.onTheWay.cents)} in orders`}
        />
        <StatCard
          label="Returned"
          value={String(workload.returned.count)}
          note={`${formatMoney(workload.returned.cents)} in 30 days`}
        />
      </div>

      <Tabs value={filter.status} onValueChange={(status) => setFilter({ ...filter, status })}>
        <div className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          <TabsList aria-label="Status">
            {STATUS_TABS.map(({ value, label }) => (
              <TabsTrigger key={value} value={value} className="px-2.5">
                {label}
                <Badge variant="secondary" className="h-4.5 px-1.5 tabular-nums">
                  {counts[value].toLocaleString("en-US")}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      </Tabs>

      <div>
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
          <div className="ml-auto">
            <ExportButton orders={visible} />
          </div>
        </div>
        <p role="status" className="flex items-center gap-1.5 text-sm not-empty:mt-3">
          {notice && (
            <>
              <CircleCheckIcon aria-hidden className="size-4 text-chart-1" />
              {notice}
            </>
          )}
        </p>
      </div>

      {/* The key gives each tab its own first page and its own useful sort order. */}
      <OrdersTable key={filter.status} orders={visible} newestFirst={filter.status !== "to-ship"} onOpen={setOpenId} />

      <OrderSheet
        order={orders.find((order) => order.id === openId)}
        onClose={() => setOpenId(null)}
        onShip={(id, shipment) => {
          ship(id, shipment);
          setNotice(`Order ${id} marked as shipped with ${shipment.carrier}.`);
          setOpenId(null);
        }}
      />
    </div>
  );
}
