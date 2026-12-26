"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { SHIFT_START_SECONDS, type Line } from "@/lib/andon";
import { formatClock } from "@/lib/format";

export const OUTPUT_CHART_TITLES = { title: "Output per hour", description: "All lines, finished units" };

const chartConfig = { units: { label: "Units", color: "var(--chart-1)" } } satisfies ChartConfig;

export function OutputChart({ lines }: { lines: Line[] }) {
  const target = lines.reduce((sum, line) => sum + line.hourlyTarget, 0);
  const hours = lines[0].hourlyOutput.map((_, hour) => ({
    start: formatClock(SHIFT_START_SECONDS + hour * 3600),
    units: lines.reduce((sum, line) => sum + line.hourlyOutput[hour], 0),
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{OUTPUT_CHART_TITLES.title}</CardTitle>
        <CardDescription>
          {OUTPUT_CHART_TITLES.description}. Target: {target}
        </CardDescription>
      </CardHeader>
      <CardContent className="relative min-h-55 flex-1">
        <ChartContainer config={chartConfig} className="absolute inset-x-4 inset-y-0 aspect-auto">
          <BarChart data={hours} margin={{ left: 0, right: 0, top: 8 }} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="start" tickLine={false} axisLine={false} tickMargin={8} />
            <YAxis tickLine={false} axisLine={false} width={32} domain={[0, 350]} ticks={[0, 100, 200, 300]} />
            <ChartTooltip content={<ChartTooltipContent />} cursor={false} />
            <Bar dataKey="units" fill="var(--color-units)" radius={[4, 4, 0, 0]} maxBarSize={48} />
            <ReferenceLine y={target} stroke="var(--foreground)" strokeDasharray="6 4" strokeWidth={1.5} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
