"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDay } from "@/lib/format";
import { groupDays, type SalesGroup, type SalesPoint } from "@/lib/sales";
import { METRIC_DEFINITIONS, type SalesMetric } from "@/lib/sales-metrics";

/** A long period shows several days per point, so the line stays readable. */
const MAX_POINTS = 30;
const DAYS_PER_POINT_IN_LONG_PERIODS = 5;

type SalesChartProps = { metric: SalesMetric; points: SalesPoint[] };

export function SalesChart({ metric, points }: SalesChartProps) {
  const daysPerPoint = points.length > MAX_POINTS ? DAYS_PER_POINT_IN_LONG_PERIODS : 1;

  return (
    <Tabs defaultValue="chart" className="flex-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <ul aria-label="Chart lines" className="flex gap-4 text-xs text-muted-foreground">
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-4 rounded-full bg-chart-1" />
            {daysPerPoint === 1 ? "This period, per day" : `This period, per ${daysPerPoint} days`}
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="h-0.5 w-4 rounded-full bg-muted-foreground/60" />
            Period before
          </li>
        </ul>
        <TabsList className="ml-auto">
          <TabsTrigger value="chart" className="px-2.5">
            Chart
          </TabsTrigger>
          <TabsTrigger value="table" className="px-2.5">
            Table
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="chart" className="relative min-h-80">
        <MetricAreas metric={metric} groups={groupDays(points, daysPerPoint)} />
      </TabsContent>
      <TabsContent value="table" className="relative min-h-80">
        <div className="absolute inset-0 overflow-y-auto">
          <DailyTable metric={metric} points={points} />
        </div>
      </TabsContent>
    </Tabs>
  );
}

const NO_CONFIG: ChartConfig = {};
const MOTION = { animationDuration: 500, animationEasing: "ease-out" } as const;

function MetricAreas({ metric, groups }: { metric: SalesMetric; groups: SalesGroup[] }) {
  const { read, format } = METRIC_DEFINITIONS[metric];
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
        <YAxis tickFormatter={format} tickLine={false} axisLine={false} width={52} allowDecimals={false} />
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

function DailyTable({ metric, points }: SalesChartProps) {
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
