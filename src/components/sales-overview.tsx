"use client";

import { useMemo, useState } from "react";
import { CHANNELS } from "@/lib/orders";
import { formatMoney, plural } from "@/lib/format";
import { TODAY } from "@/lib/sample-orders";
import { describeChange, PERIODS, summarizeSales, type SalesFilter } from "@/lib/sales";
import { ChannelSplit } from "./channel-split";
import { useOrders } from "./orders-provider";
import { ProductBars } from "./product-bars";
import { SalesChart } from "./sales-chart";
import { SentenceSelect } from "./sentence-select";
import { SiteHeader } from "./site-header";
import { WaitingOrders } from "./waiting-orders";

const PERIOD_OPTIONS = PERIODS.map((period) => ({ value: period, label: `last ${period} days` }));
const CHANNEL_OPTIONS = [
  { value: "all" as const, label: "all channels" },
  { value: CHANNELS[0], label: "the web shop" },
  { value: CHANNELS[1], label: "the marketplace" },
  { value: CHANNELS[2], label: "bike shops" },
];

export function SalesOverview() {
  const { orders } = useOrders();
  const [filter, setFilter] = useState<SalesFilter>({ period: 30, channel: "all" });
  const summary = useMemo(() => summarizeSales(orders, filter, TODAY), [orders, filter]);

  return (
    <>
      <SiteHeader current="Sales" />
      <main>
        <div className="bg-pine text-white">
          <div className="mx-auto max-w-6xl px-5 pt-8 pb-8 sm:px-8 sm:pt-12">
            <h1 className="sr-only">Sales</h1>
            <p className="max-w-4xl text-[1.7rem] leading-[1.35] font-medium text-balance sm:text-[2.6rem] sm:leading-[1.3]">
              The shop sold {formatMoney(summary.cents)} in the{" "}
              <SentenceSelect
                label="Period"
                value={filter.period}
                options={PERIOD_OPTIONS}
                onChange={(period) => setFilter({ ...filter, period })}
              />{" "}
              through{" "}
              <SentenceSelect
                label="Sales channel"
                after=","
                value={filter.channel}
                options={CHANNEL_OPTIONS}
                onChange={(channel) => setFilter({ ...filter, channel })}
              />{" "}
              {describeChange(summary.cents, summary.previousCents)} the {filter.period} days before.
            </p>
            <p className="mt-5 text-pine-soft">
              {plural(summary.orderCount, "order")}, {formatMoney(summary.averageCents)} on average.{" "}
              {summary.returnedCount} of them came back as returns.
            </p>
            <SalesChart points={summary.points} />
          </div>
        </div>

        <div className="mx-auto grid w-full max-w-6xl gap-x-14 gap-y-12 px-5 pt-12 sm:px-8 lg:grid-cols-[1.35fr_1fr]">
          <div className="space-y-12">
            <ProductBars products={summary.products} />
            <ChannelSplit channels={summary.channels} />
          </div>
          <WaitingOrders orders={orders} />
        </div>
      </main>
    </>
  );
}
