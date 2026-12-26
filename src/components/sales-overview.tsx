"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { Suspense, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUrlFilter } from "@/hooks/use-url-filter";
import { formatMoney, formatPercent, plural } from "@/lib/format";
import { CHANNELS, type Order } from "@/lib/orders";
import { changeRatio, PERIODS, summarizeSales, type SalesFilter, type SalesSummary } from "@/lib/sales";
import { METRIC_DEFINITIONS, SALES_METRICS, type SalesMetric } from "@/lib/sales-metrics";
import { TODAY } from "@/lib/sample-orders";
import { salesUrlFilter } from "@/lib/url-filter";
import { ChangeBadge } from "./change-badge";
import { ChannelSplit } from "./channel-split";
import { FilterSelect } from "./filter-select";
import { LoadError } from "./load-error";
import { MetricStrip } from "./metric-strip";
import { useOrders } from "./orders-provider";
import { PageHeader } from "./page-header";
import { BlockRow, PageBody, RailLayout } from "./page-layout";
import { RankedBars } from "./ranked-bars";
import { SalesChart } from "./sales-chart";
import { BEST_SELLERS, BLOCK_ROWS, SalesSkeleton, TOP_CITIES } from "./sales-skeleton";
import { ShippingQueue } from "./shipping-queue";

const PERIOD_OPTIONS = PERIODS.map((period) => ({ value: period, label: `Last ${period} days` }));
const CHANNEL_OPTIONS: { value: SalesFilter["channel"]; label: string }[] = [
  { value: "all", label: "All channels" },
  ...CHANNELS.map((channel) => ({ value: channel, label: channel })),
];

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
      <PageHeader title="Sales">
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
      <PageHeader title="Sales">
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
        {state.status === "ready" && <SalesContent orders={state.orders} filter={filter} />}
      </PageBody>
    </>
  );
}

function SalesContent({ orders, filter }: { orders: Order[]; filter: SalesFilter }) {
  const summary = useMemo(() => summarizeSales(orders, filter, TODAY), [orders, filter]);

  return (
    <RailLayout rail={<ShippingQueue orders={orders} />}>
      <Performance summary={summary} comparison={`vs the ${filter.period} days before`} />
      <BlockRow>
        <ChannelSplit channels={summary.channels} />
        <RankedBars
          {...BEST_SELLERS}
          rows={summary.products.slice(0, BLOCK_ROWS).map(({ product, units, cents }) => ({
            name: product,
            detail: plural(units, "unit"),
            value: formatMoney(cents),
            amount: cents,
          }))}
        />
        <RankedBars
          {...TOP_CITIES}
          rows={summary.cities.slice(0, BLOCK_ROWS).map(({ city, orderCount, cents }) => ({
            name: city,
            detail: plural(orderCount, "order"),
            value: formatMoney(cents),
            amount: cents,
          }))}
        />
      </BlockRow>
    </RailLayout>
  );
}

function Performance({ summary, comparison }: { summary: SalesSummary; comparison: string }) {
  const [metric, setMetric] = useState<SalesMetric>("sales");
  const { current, previous, points } = summary;

  const metrics = SALES_METRICS.map((value) => {
    const { label, read, format } = METRIC_DEFINITIONS[value];
    const number = format(read(current) ?? 0);
    if (value === "returned") {
      return {
        value,
        label,
        number,
        note: `${formatPercent(current.returnedCount / Math.max(1, current.orderCount))} of orders`,
      };
    }
    const change = changeRatio(read(current) ?? 0, read(previous) ?? 0);
    return {
      value,
      label,
      number,
      badge: change !== null && <ChangeBadge ratio={change} />,
      note: change === null ? "Nothing to compare with" : comparison,
    };
  });

  return (
    <TabsPrimitive.Root
      className="flex flex-1 flex-col"
      value={metric}
      onValueChange={(value: SalesMetric) => setMetric(value)}>
      <Card className="flex-1 gap-0 py-0">
        <MetricStrip label="Metric" metrics={metrics} />
        <TabsPrimitive.Panel value={metric} className="flex flex-1 flex-col border-t outline-none">
          <CardContent className="flex flex-1 flex-col py-4">
            <SalesChart metric={metric} points={points} />
          </CardContent>
        </TabsPrimitive.Panel>
      </Card>
    </TabsPrimitive.Root>
  );
}
