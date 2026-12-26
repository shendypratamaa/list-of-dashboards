"use client";

import { Pie, PieChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { AnalyticsSummary, Device } from "@/lib/analytics";
import { formatCount, formatPercent } from "@/lib/format";

const COLORS: Record<Device, string> = { Desktop: "var(--chart-1)", Mobile: "var(--chart-2)" };
const NO_CONFIG: ChartConfig = {};

type DevicesDonutProps = { devices: AnalyticsSummary["devices"]; visitors: number };

export function DevicesDonut({ devices, visitors }: DevicesDonutProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Devices</CardTitle>
        <CardDescription>What visitors browse with</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 items-center gap-6">
        <div className="relative size-36 shrink-0">
          <ChartContainer
            config={NO_CONFIG}
            className="aspect-square size-full"
            initialDimension={{ width: 144, height: 144 }}
          >
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel />} />
              <Pie
                data={devices.map((device) => ({ ...device, fill: COLORS[device.name] }))}
                dataKey="count"
                nameKey="name"
                innerRadius={48}
                outerRadius={68}
                strokeWidth={3}
                stroke="var(--card)"
                startAngle={90}
                endAngle={-270}
                animationBegin={0}
                animationDuration={500}
              />
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <span className="text-lg leading-tight font-semibold tabular-nums">{formatCount(visitors)}</span>
            <span className="text-xs text-muted-foreground">visitors</span>
          </div>
        </div>
        <ul className="grid flex-1 gap-4">
          {devices.map(({ name, count }) => (
            <li key={name} className="grid gap-0.5 border-l-4 pl-3" style={{ borderColor: COLORS[name] }}>
              <span className="text-muted-foreground">{name}</span>
              <span className="flex items-baseline gap-2">
                <span className="text-xl font-semibold tabular-nums">{formatPercent(count / visitors)}</span>
                <span className="text-muted-foreground tabular-nums">{formatCount(count)}</span>
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
