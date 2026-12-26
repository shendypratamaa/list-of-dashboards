"use client";

import { Bar, BarChart, CartesianGrid, LabelList, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import type { WeekdayVisits } from "@/lib/analytics";
import { formatCount, formatPercent } from "@/lib/format";

export const WEEKDAY_TITLES = { title: "Busiest days", description: "Average visitors per weekday" };

const chartConfig = { average: { label: "Visitors", color: "var(--chart-1)" } } satisfies ChartConfig;

/** Highlights one bar, so the answer is visible before reading the numbers. */
export function BusiestDays({ weekdays }: { weekdays: WeekdayVisits[] }) {
  const busiest = weekdays.reduce((a, b) => (b.average > a.average ? b : a));
  const mean = weekdays.reduce((sum, { average }) => sum + average, 0) / weekdays.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{WEEKDAY_TITLES.title}</CardTitle>
        <CardDescription>{WEEKDAY_TITLES.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-56 w-full"
          initialDimension={{ width: 480, height: 224 }}
        >
          <BarChart
            data={weekdays.map((day) => ({
              ...day,
              average: Math.round(day.average),
              fillOpacity: day === busiest ? 1 : 0.3,
            }))}
            margin={{ top: 20, left: 0, right: 0 }}
            accessibilityLayer
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="weekday"
              tickFormatter={(weekday: string) => weekday.slice(0, 3)}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <Bar dataKey="average" fill="var(--color-average)" radius={6} animationDuration={500}>
              <LabelList
                dataKey="average"
                position="top"
                formatter={(value) => formatCount(Number(value))}
                className="fill-foreground"
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="text-muted-foreground">
        <p>
          <span className="font-medium text-foreground">{busiest.weekday}</span> brings{" "}
          {formatPercent(busiest.average / mean - 1)} more visitors than an average day.
        </p>
      </CardFooter>
    </Card>
  );
}
