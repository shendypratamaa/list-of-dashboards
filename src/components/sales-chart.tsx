"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDay } from "@/lib/format";
import { daysPerPoint, groupDays, type SalesGroup, type SalesPoint } from "@/lib/sales";
import { METRIC_DEFINITIONS, SALES_METRICS, type SalesMetric } from "@/lib/sales-metrics";
import { FilterSelect } from "./filter-select";

export const SALES_CHART_TITLES = { title: "Trend", description: "Compared with the period before" };

const METRIC_OPTIONS = SALES_METRICS.map((metric) => ({ value: metric, label: METRIC_DEFINITIONS[metric].label }));

export function SalesChart({ points }: { points: SalesPoint[] }) {
  const [metric, setMetric] = useState<SalesMetric>("sales");
  const groupSize = daysPerPoint(points.length);
  const groups = useMemo(() => groupDays(points, groupSize), [points, groupSize]);

  return (
    <Tabs defaultValue="chart" className="flex-1">
      <Card className="flex-1">
        <CardHeader>
          <CardTitle>{SALES_CHART_TITLES.title}</CardTitle>
          <CardDescription>{SALES_CHART_TITLES.description}</CardDescription>
          <CardAction className="flex flex-wrap justify-end gap-2">
            <FilterSelect label="Metric" value={metric} options={METRIC_OPTIONS} onChange={setMetric} />
            <TabsList>
              <TabsTrigger value="chart" className="px-2.5">
                Chart
              </TabsTrigger>
              <TabsTrigger value="table" className="px-2.5">
                Table
              </TabsTrigger>
            </TabsList>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col">
          <TabsContent value="chart" className="flex flex-col gap-3">
            <div className="relative min-h-(--chart-height) flex-1">
              <MetricAreas metric={metric} groups={groups} />
            </div>
            <ul aria-label="Chart lines" className="flex justify-center gap-4 text-xs">
              <li className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-[2px] bg-chart-1" />
                {groupSize === 1 ? "This period, per day" : `This period, per ${groupSize} days`}
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden className="size-2 rounded-[2px] bg-muted-foreground/60" />
                Period before
              </li>
            </ul>
          </TabsContent>
          <TabsContent value="table" className="relative min-h-(--chart-height)">
            <div className="absolute inset-0 overflow-y-auto">
              <DailyTable metric={metric} points={points} />
            </div>
          </TabsContent>
        </CardContent>
      </Card>
    </Tabs>
  );
}

const NO_CONFIG: ChartConfig = {};
const MOTION = { animationDuration: 500, animationEasing: "ease-out" } as const;

function MetricAreas({ metric, groups }: { metric: SalesMetric; groups: SalesGroup[] }) {
  const { read, formatShort } = METRIC_DEFINITIONS[metric];
  return (
    <ChartContainer
      config={NO_CONFIG}
      className="absolute inset-0 aspect-auto"
      initialDimension={{ width: 960, height: 320 }}
    >
      <AreaChart data={groups} margin={{ left: 0, right: 12, top: 8 }} accessibilityLayer>
        <defs>
          <linearGradient id="metric-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="day"
          tickFormatter={formatDay}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={40}
        />
        <YAxis tickFormatter={formatShort} tickLine={false} axisLine={false} width={84} allowDecimals={false} />
        <ChartTooltip
          content={({ active, payload }) => {
            const group: SalesGroup | undefined = payload?.[0]?.payload;
            return active && group ? <MetricTooltip metric={metric} group={group} /> : null;
          }}
        />
        <Area
          dataKey={(group: SalesGroup) => read(group.previous)}
          type="monotone"
          connectNulls
          fill="none"
          stroke="var(--muted-foreground)"
          strokeOpacity={0.5}
          strokeWidth={1.5}
          {...MOTION}
        />
        <Area
          dataKey={(group: SalesGroup) => read(group.current)}
          type="monotone"
          connectNulls
          fill="url(#metric-fill)"
          stroke="var(--chart-1)"
          strokeWidth={2}
          {...MOTION}
        />
      </AreaChart>
    </ChartContainer>
  );
}

const formatRange = (first: string, last: string) =>
  first === last ? formatDay(first) : `${formatDay(first)} to ${formatDay(last)}`;

function MetricTooltip({ metric, group }: { metric: SalesMetric; group: SalesGroup }) {
  const rows = [
    { days: formatRange(group.day, group.lastDay), totals: group.current, color: "bg-chart-1" },
    {
      days: formatRange(group.previousDay, group.previousLastDay),
      totals: group.previous,
      color: "bg-muted-foreground/60",
    },
  ];
  return (
    <div className="grid min-w-44 gap-1.5 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
      <span className="font-medium">{METRIC_DEFINITIONS[metric].label}</span>
      {rows.map(({ days, totals, color }) => (
        <span key={days} className="flex items-center gap-2">
          <span aria-hidden className={`h-0.5 w-3 rounded-full ${color}`} />
          <span className="text-muted-foreground">{days}</span>
          <span className="ml-auto pl-3 font-medium tabular-nums">{showMetric(metric, totals)}</span>
        </span>
      ))}
    </div>
  );
}

function showMetric(metric: SalesMetric, totals: SalesPoint["current"]): string {
  const { read, format } = METRIC_DEFINITIONS[metric];
  const value = read(totals);
  return value === null ? "No orders" : format(value);
}

function DailyTable({ metric, points }: { metric: SalesMetric; points: SalesPoint[] }) {
  const { label } = METRIC_DEFINITIONS[metric];
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Day</TableHead>
          <TableHead className="text-right">{label}</TableHead>
          <TableHead className="text-right">Compared day</TableHead>
          <TableHead className="text-right">{label}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {points.map((point) => (
          <TableRow key={point.day}>
            <TableCell>{formatDay(point.day)}</TableCell>
            <TableCell className="text-right font-medium tabular-nums">{showMetric(metric, point.current)}</TableCell>
            <TableCell className="text-right text-muted-foreground">{formatDay(point.previousDay)}</TableCell>
            <TableCell className="text-right text-muted-foreground tabular-nums">
              {showMetric(metric, point.previous)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
