"use client";

import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import type { AnalyticsSummary } from "@/lib/analytics";
import { formatCount, formatPercent } from "@/lib/format";

export const PATH_TITLES = { title: "Path to an order", description: "Visitors who reach each step" };

const chartConfig = { count: { label: "Visitors", color: "var(--chart-1)" } } satisfies ChartConfig;

export function OrderPath({ steps }: { steps: AnalyticsSummary["funnel"] }) {
  const visited = steps[0].count;
  const data = steps.map(({ step, count }, index) => ({
    step: step.replaceAll(" ", "\u00a0"),
    count,
    // No-break spaces keep the label and the step name on one line.
    label: `${formatCount(count)}\u00a0(${formatShare(count / visited)})`,
    fillOpacity: 1 - index * 0.14,
  }));
  const worst = steps
    .slice(1)
    .map(({ step, count }, index) => ({ step, lost: 1 - count / steps[index].count }))
    .reduce((a, b) => (b.lost > a.lost ? b : a));

  return (
    <Card className="@5xl/main:col-span-2">
      <CardHeader>
        <CardTitle>{PATH_TITLES.title}</CardTitle>
        <CardDescription>{PATH_TITLES.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-56 w-full"
          initialDimension={{ width: 800, height: 224 }}
        >
          <BarChart data={data} layout="vertical" margin={{ left: 0, right: 96 }} accessibilityLayer>
            <XAxis type="number" hide />
            <YAxis
              type="category"
              dataKey="step"
              tickLine={false}
              axisLine={false}
              width={120}
              tick={{ fill: "var(--foreground)" }}
            />
            <Bar dataKey="count" fill="var(--color-count)" radius={6} maxBarSize={34} animationDuration={500}>
              <LabelList dataKey="label" position="right" offset={8} className="fill-foreground font-medium" />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="text-muted-foreground">
        <p>
          Most visitors leave before <span className="font-medium text-foreground">{worst.step}</span>. Only{" "}
          {formatPercent(1 - worst.lost)} go on to that step.
        </p>
      </CardFooter>
    </Card>
  );
}

/** Small shares keep one decimal, because the last steps are a few percent. */
const formatShare = (ratio: number) => (ratio < 0.1 ? `${(ratio * 100).toFixed(1)}%` : formatPercent(ratio));
