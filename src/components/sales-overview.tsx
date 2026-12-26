"use client";

import { useMemo, useState } from "react";
import { formatMoney, formatPercent } from "@/lib/format";
import { CHANNELS, type Order } from "@/lib/orders";
import { averageOrder, changeRatio, PERIODS, summarizeSales, type SalesFilter } from "@/lib/sales";
import { TODAY } from "@/lib/sample-orders";
import { ChannelSplit } from "./channel-split";
import { FilterSelect } from "./filter-select";
import { useOrders } from "./orders-provider";
import { PageHeader } from "./page-header";
import { ProductBars } from "./product-bars";
import { SalesChart } from "./sales-chart";
import { SalesSkeleton } from "./sales-skeleton";
import { StatCard } from "./stat-card";
import { WaitingOrders } from "./waiting-orders";

const PERIOD_OPTIONS = PERIODS.map((period) => ({ value: period, label: `Last ${period} days` }));
const CHANNEL_OPTIONS: { value: SalesFilter["channel"]; label: string }[] = [
  { value: "all", label: "All channels" },
  ...CHANNELS.map((channel) => ({ value: channel, label: channel })),
];

export function SalesOverview() {
  const { orders } = useOrders();
  const [filter, setFilter] = useState<SalesFilter>({ period: 30, channel: "all" });

  return (
    <>
      <PageHeader title="Sales" />
      <div className="grid gap-4 p-4 lg:p-6">
        <div className="flex flex-wrap gap-2">
          <FilterSelect
            label="Period"
            value={filter.period}
            options={PERIOD_OPTIONS}
            onChange={(period) => setFilter({ ...filter, period })}
          />
          <FilterSelect
            label="Sales channel"
            value={filter.channel}
            options={CHANNEL_OPTIONS}
            onChange={(channel) => setFilter({ ...filter, channel })}
          />
        </div>
        {orders ? <SalesContent orders={orders} filter={filter} /> : <SalesSkeleton />}
      </div>
    </>
  );
}

function SalesContent({ orders, filter }: { orders: Order[]; filter: SalesFilter }) {
  const { current, previous, points, products, channels } = useMemo(
    () => summarizeSales(orders, filter, TODAY),
    [orders, filter],
  );
  const comparison = `vs the ${filter.period} days before`;

  return (
    <div className="grid animate-in grid-cols-1 gap-4 duration-300 fade-in-0">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Sales"
          value={formatMoney(current.cents)}
          change={changeRatio(current.cents, previous.cents)}
          note={comparison}
        />
        <StatCard
          label="Orders"
          value={String(current.orderCount)}
          change={changeRatio(current.orderCount, previous.orderCount)}
          note={comparison}
        />
        <StatCard
          label="Average order"
          value={formatMoney(averageOrder(current))}
          change={changeRatio(averageOrder(current), averageOrder(previous))}
          note={comparison}
        />
        <StatCard
          label="Returned"
          value={String(current.returnedCount)}
          note={`${formatPercent(current.returnedCount / Math.max(1, current.orderCount))} of orders`}
        />
      </div>

      <SalesChart points={points} />

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <div className="grid gap-4">
          <ProductBars products={products} />
          <ChannelSplit channels={channels} />
        </div>
        <WaitingOrders orders={orders} />
      </div>
    </div>
  );
}
