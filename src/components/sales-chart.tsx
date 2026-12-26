"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDay, formatMoney } from "@/lib/format";
import type { SalesPoint } from "@/lib/sales";

const chartConfig = {
  previousCents: { label: "Period before", color: "var(--muted-foreground)" },
  cents: { label: "This period", color: "var(--chart-1)" },
} satisfies ChartConfig;

export function SalesChart({ points }: { points: SalesPoint[] }) {
  return (
    <Tabs defaultValue="chart">
      <Card>
        <CardHeader>
          <CardTitle>Sales per day</CardTitle>
          <CardDescription>Compared with the period before</CardDescription>
          <CardAction>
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
        <CardContent>
          <TabsContent value="chart">
            <DailyAreas points={points} />
          </TabsContent>
          <TabsContent value="table" className="h-72 overflow-y-auto">
            <DailyTable points={points} />
          </TabsContent>
        </CardContent>
      </Card>
    </Tabs>
  );
}

function DailyAreas({ points }: { points: SalesPoint[] }) {
  return (
    <ChartContainer
      config={chartConfig}
      className="aspect-auto h-72 w-full"
      initialDimension={{ width: 960, height: 288 }}
    >
      <AreaChart data={points} margin={{ left: 0, right: 12, top: 8 }} accessibilityLayer>
        <defs>
          <linearGradient id="sales-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-cents)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--color-cents)" stopOpacity={0.02} />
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
        <YAxis tickFormatter={formatMoney} tickLine={false} axisLine={false} width={52} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              className="min-w-52"
              labelFormatter={(_, payload) => {
                const point: SalesPoint | undefined = payload[0]?.payload;
                return point && `${formatDay(point.day)}, compared with ${formatDay(point.previousDay)}`;
              }}
              formatter={(value, name) => (
                <>
                  <span
                    className="h-2.5 w-2.5 shrink-0 self-center rounded-[2px]"
                    style={{ background: `var(--color-${name})` }}
                  />
                  <span className="text-muted-foreground">{chartConfig[name as keyof typeof chartConfig].label}</span>
                  <span className="ml-auto font-medium">{formatMoney(Number(value))}</span>
                </>
              )}
            />
          }
        />
        <Area
          dataKey="previousCents"
          type="monotone"
          fill="none"
          stroke="var(--color-previousCents)"
          strokeOpacity={0.6}
          strokeWidth={1.5}
          isAnimationActive={false}
        />
        <Area
          dataKey="cents"
          type="monotone"
          fill="url(#sales-fill)"
          stroke="var(--color-cents)"
          strokeWidth={2}
          isAnimationActive={false}
        />
        <ChartLegend content={<ChartLegendContent />} />
      </AreaChart>
    </ChartContainer>
  );
}

function DailyTable({ points }: { points: SalesPoint[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Day</TableHead>
          <TableHead className="text-right">Sales</TableHead>
          <TableHead className="text-right">Compared day</TableHead>
          <TableHead className="text-right">Sales</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {points.map((point) => (
          <TableRow key={point.day}>
            <TableCell>{formatDay(point.day)}</TableCell>
            <TableCell className="text-right tabular-nums">{formatMoney(point.cents)}</TableCell>
            <TableCell className="text-right">{formatDay(point.previousDay)}</TableCell>
            <TableCell className="text-right tabular-nums">{formatMoney(point.previousCents)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
