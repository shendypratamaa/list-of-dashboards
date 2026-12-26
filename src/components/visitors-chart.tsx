"use client";

import { useState, type ReactNode } from "react";
import { Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DEVICES, type AnalyticsFilter, type AnalyticsSummary, type Device, type VisitPoint } from "@/lib/analytics";
import { formatDay } from "@/lib/format";
import { changeRatio } from "@/lib/sales";
import { cn } from "@/lib/utils";
import { VISIT_METRIC_DEFINITIONS, VISIT_METRICS, type VisitMetric } from "@/lib/visit-metrics";
import { ChangeBadge } from "./change-badge";
import { FadeOnChange } from "./stat-cards";
import { TextSkeleton } from "./text-skeleton";

type VisitorsChartProps = { summary: AnalyticsSummary; filter: AnalyticsFilter };

/** shadcn's interactive chart: the numbers in the header choose what the chart shows. */
export function VisitorsChart({ summary, filter: { period, device } }: VisitorsChartProps) {
  const devices = DEVICES.filter((name) => device === "all" || device === name);
  const [metric, setMetric] = useState<VisitMetric>("visitors");

  return (
    <Tabs defaultValue="chart">
      <ChartFrame
        description={`Last ${period} days, compared with the ${period} days before`}
        metrics={VISIT_METRICS.map((name) => {
          const { label, read, format } = VISIT_METRIC_DEFINITIONS[name];
          const now = read(summary.current);
          const before = read(summary.previous);
          // Two values that read the same count as no change.
          const change = format(now) === format(before) ? 0 : (changeRatio(now, before) ?? 0);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={metric === name}
              onClick={() => setMetric(name)}
              className={cn(
                METRIC_CELL,
                "cursor-pointer transition-colors outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:bg-muted",
              )}
            >
              <MetricText label={label} value={format(now)} badge={<ChangeBadge ratio={change} />} />
            </button>
          );
        })}
      >
        <div className="flex items-center justify-between gap-4 pb-4">
          <ul aria-label="Chart colors" className="flex gap-4 text-sm">
            {devices.map((name) => (
              <li key={name} className="flex items-center gap-2">
                <span aria-hidden className="size-2.5 rounded-sm" style={{ background: chartConfig[name].color }} />
                {name}
              </li>
            ))}
          </ul>
          <TabsList>
            <TabsTrigger value="chart" className="px-2.5">
              Chart
            </TabsTrigger>
            <TabsTrigger value="table" className="px-2.5">
              Table
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="chart">
          <MetricPlot metric={metric} points={summary.points} devices={devices} />
        </TabsContent>
        <TabsContent value="table" className="h-(--chart-height) overflow-y-auto">
          <MetricTable metric={metric} points={summary.points} devices={devices} />
        </TabsContent>
      </ChartFrame>
    </Tabs>
  );
}

export function VisitorsChartSkeleton() {
  return (
    <ChartFrame
      description={<TextSkeleton>Last 30 days, compared with the 30 days before</TextSkeleton>}
      metrics={VISIT_METRICS.map((name) => (
        <div key={name} className={METRIC_CELL}>
          <MetricText
            label={VISIT_METRIC_DEFINITIONS[name].label}
            value={<TextSkeleton>25,353</TextSkeleton>}
            badge={<Skeleton className="h-5 w-14 rounded-full" />}
          />
        </div>
      ))}
    >
      <Skeleton className="mb-4 ml-auto h-8 w-29" />
      <Skeleton className="h-(--chart-height)" />
    </ChartFrame>
  );
}

const METRIC_CELL =
  "flex flex-col justify-center gap-1 border-t px-4 py-4 text-left even:border-l @5xl/main:border-t-0 @5xl/main:border-l @5xl/main:px-6";

function MetricText({ label, value, badge }: { label: string; value: ReactNode; badge: ReactNode }) {
  return (
    <>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-2xl font-semibold tabular-nums">
          <FadeOnChange value={value} />
        </span>
        {badge}
      </span>
    </>
  );
}

type ChartFrameProps = { description: ReactNode; metrics: ReactNode; children: ReactNode };

function ChartFrame({ description, metrics, children }: ChartFrameProps) {
  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-col border-b @5xl/main:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-4 py-4">
          <CardTitle>Website traffic</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        <div className="grid grid-cols-2 @5xl/main:grid-cols-4">{metrics}</div>
      </div>
      <CardContent className="py-4">{children}</CardContent>
    </Card>
  );
}

const chartConfig = {
  Desktop: { label: "Desktop", color: "var(--chart-1)" },
  Mobile: { label: "Mobile", color: "var(--chart-2)" },
} satisfies ChartConfig;

type MetricViewProps = { metric: VisitMetric; points: VisitPoint[]; devices: Device[] };

/** Counts are stacked bars, so each bar is the total of its day. Rates and averages are one line per device. */
function MetricPlot({ metric, points, devices }: MetricViewProps) {
  const { read, format, canStack } = VISIT_METRIC_DEFINITIONS[metric];
  const data = points.map(({ day, byDevice }) => ({
    day,
    Desktop: read(byDevice.Desktop),
    Mobile: read(byDevice.Mobile),
  }));

  return (
    <ChartContainer
      config={chartConfig}
      className="aspect-auto h-(--chart-height) w-full"
      initialDimension={{ width: 1200, height: 300 }}
    >
      <ComposedChart data={data} margin={{ left: 0, right: 12, top: 8 }} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="day"
          tickFormatter={formatDay}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={32}
        />
        <YAxis tickFormatter={format} tickLine={false} axisLine={false} width={44} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              className="min-w-40"
              labelFormatter={(_, payload) => {
                const point: { day: string } | undefined = payload[0]?.payload;
                if (!point) return null;
                const total = payload.reduce((sum, { value }) => sum + Number(value), 0);
                return (
                  <span className="flex justify-between gap-4">
                    {formatDay(point.day)}
                    {canStack && devices.length > 1 && <span className="tabular-nums">{format(total)}</span>}
                  </span>
                );
              }}
              formatter={(value, name) => (
                <span className="flex w-full items-center gap-2">
                  <span
                    aria-hidden
                    className="size-2.5 rounded-[2px]"
                    style={{ background: chartConfig[name as Device].color }}
                  />
                  <span className="text-muted-foreground">{name}</span>
                  <span className="ml-auto font-medium tabular-nums">{format(Number(value))}</span>
                </span>
              )}
            />
          }
        />
        {devices.map((name, index) =>
          canStack ? (
            <Bar
              key={name}
              dataKey={name}
              stackId="devices"
              fill={`var(--color-${name})`}
              radius={index === devices.length - 1 ? [3, 3, 0, 0] : 0}
              maxBarSize={48}
              animationDuration={500}
            />
          ) : (
            <Line
              key={name}
              dataKey={name}
              type="monotone"
              stroke={`var(--color-${name})`}
              strokeWidth={2}
              dot={false}
              animationDuration={500}
            />
          ),
        )}
      </ComposedChart>
    </ChartContainer>
  );
}

function MetricTable({ metric, points, devices }: MetricViewProps) {
  const { label, read, format } = VISIT_METRIC_DEFINITIONS[metric];
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Day</TableHead>
          {devices.length > 1 &&
            devices.map((name) => (
              <TableHead key={name} className="text-right">
                {name}
              </TableHead>
            ))}
          <TableHead className="text-right">{label}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {points.map(({ day, totals, byDevice }) => (
          <TableRow key={day}>
            <TableCell>{formatDay(day)}</TableCell>
            {devices.length > 1 &&
              devices.map((name) => (
                <TableCell key={name} className="text-right text-muted-foreground tabular-nums">
                  {format(read(byDevice[name]))}
                </TableCell>
              ))}
            <TableCell className="text-right font-medium tabular-nums">{format(read(totals))}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
