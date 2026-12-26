"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const STRIP = "relative grid grid-cols-2 gap-1 p-1.5";
const COLUMNS = {
  4: "lg:grid-cols-4",
  5: "max-lg:*:data-[tile]:last:col-span-2 lg:grid-cols-5",
};
const TILE = "grid content-start gap-1 rounded-lg px-3 py-2.5 text-left";

type Metric<T extends string> = { value: T; label: string; number: ReactNode; badge?: ReactNode; note: ReactNode };

type MetricStripProps<T extends string> = { label: string; metrics: Metric<T>[] };

/** Key numbers that also work as tabs. Place it inside TabsPrimitive.Root. */
export function MetricStrip<T extends string>({ label, metrics }: MetricStripProps<T>) {
  return (
    <TabsPrimitive.List aria-label={label} className={cn(STRIP, COLUMNS[metrics.length as keyof typeof COLUMNS])}>
      <TabsPrimitive.Indicator className="absolute top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-lg bg-muted transition-[top,left,width,height] duration-300 ease-out motion-reduce:transition-none" />
      {metrics.map((metric) => (
        <TabsPrimitive.Tab
          key={metric.value}
          value={metric.value}
          data-tile
          className={cn(
            TILE,
            "group relative cursor-pointer outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          <MetricText {...metric} />
        </TabsPrimitive.Tab>
      ))}
    </TabsPrimitive.List>
  );
}

export function MetricStripSkeleton({ metrics }: { metrics: Metric<string>[] }) {
  return (
    <div className={cn(STRIP, COLUMNS[metrics.length as keyof typeof COLUMNS])}>
      {metrics.map((metric) => (
        <div key={metric.value} data-tile className={TILE}>
          <MetricText {...metric} />
        </div>
      ))}
    </div>
  );
}

function MetricText({ label, number, badge, note }: Metric<string>) {
  return (
    <>
      <span className="text-sm text-muted-foreground transition-colors group-data-active:text-foreground">{label}</span>
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-2xl font-semibold tracking-tight tabular-nums">{number}</span>
        {badge}
      </span>
      <span className="text-xs text-muted-foreground">{note}</span>
    </>
  );
}
