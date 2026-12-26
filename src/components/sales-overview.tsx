"use client";

import { Suspense, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useUrlFilter } from "@/hooks/use-url-filter";
import { describeChange, formatMoneyShort, formatPercent, plural } from "@/lib/format";
import { CHANNELS, type Order } from "@/lib/orders";
import { changeRatio, daysPerPoint, groupDays, PERIOD_OPTIONS, summarizeSales, type SalesFilter, type SalesSummary } from "@/lib/sales";
import { METRIC_DEFINITIONS, SALES_METRICS } from "@/lib/sales-metrics";
import { TODAY } from "@/lib/sample-orders";
import { salesUrlFilter } from "@/lib/url-filter";
import { ChangeBadge } from "./change-badge";
import { ChannelSplit } from "./channel-split";
import { ChartCardSkeleton } from "./chart-card-skeleton";
import { FilterSelect } from "./filter-select";
import { FulfillmentCard, FulfillmentSkeleton } from "./fulfillment-card";
import { LoadError } from "./load-error";
import { useOrders } from "./orders-provider";
import { PageHeader } from "./page-header";
import { MainAndSide, PageBody, ThreeBlocks } from "./page-layout";
import { RankedBars, RankedBarsSkeleton } from "./ranked-bars";
import { RecentOrders, RecentOrdersSkeleton } from "./recent-orders";
import { SALES_CHART_TITLES, SalesChart } from "./sales-chart";
import { ShippingQueue, ShippingQueueSkeleton } from "./shipping-queue";
import { Sparkline } from "./sparkline";
import { StatCards, StatCardsSkeleton, type StatWithTrend } from "./stat-cards";

const CHANNEL_OPTIONS: { value: SalesFilter["channel"]; label: string }[] = [
  { value: "all", label: "All channels" },
  ...CHANNELS.map((channel) => ({ value: channel, label: channel })),
];

const ROWS = 6;
const CHANNEL_TITLES = { title: "Channels", description: "Where the sales come from" };
const PRODUCT_TITLES = { title: "Best sellers", description: `Top ${ROWS} products by sales` };
const CITY_TITLES = { title: "Top cities", description: `Top ${ROWS} cities by sales` };

/** The static page is built without a URL query, so the filters appear once the browser reads it. */
export function SalesOverview() {
  return (
    <Suspense fallback={<SalesFallback />}>
      <FilteredSales />
    </Suspense>
  );
}

function SalesFallback() {
  return (
    <>
      <PageHeader title="Store sales">
        <Skeleton className="h-8 w-31" />
        <Skeleton className="h-8 w-30" />
      </PageHeader>
      <PageBody>
        <SalesSkeleton />
      </PageBody>
    </>
  );
}

function FilteredSales() {
  const { state, retry } = useOrders();
  const [filter, setFilter] = useUrlFilter(salesUrlFilter);

  return (
    <>
      <PageHeader title="Store sales">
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
      </PageHeader>
      <PageBody>
        {state.status === "loading" && <SalesSkeleton />}
        {state.status === "failed" && <LoadError onRetry={retry} />}
        {state.status === "ready" && <SalesContent orders={state.data} filter={filter} />}
      </PageBody>
    </>
  );
}

function SalesContent({ orders, filter }: { orders: Order[]; filter: SalesFilter }) {
  const summary = useMemo(() => summarizeSales(orders, filter, TODAY), [orders, filter]);

  return (
    <>
      <StatCards stats={salesStats(summary, filter)} />
      <MainAndSide main={<SalesChart points={summary.points} />} side={<ShippingQueue orders={orders} />} />
      <MainAndSide
        main={<RecentOrders orders={summary.orders} channel={filter.channel} />}
        side={<FulfillmentCard orders={summary.orders} />}
      />
      <ThreeBlocks>
        <ChannelSplit {...CHANNEL_TITLES} channels={summary.channels} />
        <RankedBars
          {...PRODUCT_TITLES}
          rows={summary.products.slice(0, ROWS).map(({ product, units, amount }) => ({
            name: product,
            detail: plural(units, "unit"),
            value: formatMoneyShort(amount),
            amount,
          }))}
        />
        <RankedBars
          {...CITY_TITLES}
          rows={summary.cities.slice(0, ROWS).map(({ city, orderCount, amount }) => ({
            name: city,
            detail: plural(orderCount, "order"),
            value: formatMoneyShort(amount),
            amount,
          }))}
        />
      </ThreeBlocks>
    </>
  );
}

function salesStats({ current, previous, points }: SalesSummary, { period }: SalesFilter): StatWithTrend[] {
  const groups = groupDays(points, daysPerPoint(points.length));
  return SALES_METRICS.map((metric) => {
    const { label, read, format, formatShort } = METRIC_DEFINITIONS[metric];
    const now = read(current) ?? 0;
    const before = read(previous) ?? 0;
    // Days without a value, such as the average of no orders, are skipped as in the trend chart.
    const values = groups.map((group) => read(group.current)).filter((value) => value !== null);
    const trend = <Sparkline values={values} />;
    if (metric === "returned") {
      return {
        label,
        value: format(now),
        trend,
        headline: `${formatPercent(now / Math.max(1, current.orderCount))} of orders`,
        note: `${format(before)} in the ${period} days before`,
      };
    }
    const change = changeRatio(now, before);
    return {
      label,
      value: formatShort(now),
      trend,
      badge: change !== null && <ChangeBadge ratio={change} />,
      headline: change === null ? "Nothing to compare with" : describeChange(now, before, format),
      note: `Compared with the ${period} days before`,
    };
  });
}

function SalesSkeleton() {
  return (
    <>
      <span role="status" className="sr-only">
        Loading sales
      </span>
      <StatCardsSkeleton labels={SALES_METRICS.map((metric) => METRIC_DEFINITIONS[metric].label)} />
      <MainAndSide main={<ChartCardSkeleton {...SALES_CHART_TITLES} />} side={<ShippingQueueSkeleton />} />
      <MainAndSide main={<RecentOrdersSkeleton />} side={<FulfillmentSkeleton />} />
      <ThreeBlocks>
        <RankedBarsSkeleton {...CHANNEL_TITLES} count={ROWS} />
        <RankedBarsSkeleton {...PRODUCT_TITLES} count={ROWS} />
        <RankedBarsSkeleton {...CITY_TITLES} count={ROWS} />
      </ThreeBlocks>
    </>
  );
}
