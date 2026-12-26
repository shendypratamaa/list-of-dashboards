import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TextSkeleton } from "./text-skeleton";

type RankedRow = { name: string; detail: string; value: string; amount: number };

type RankedBarsProps = { title: string; description: string; rows: RankedRow[]; className?: string };

/** Compares rows by amount. The rows spread out when the card is taller than its content. */
export function RankedBars({ title, description, rows, className }: RankedBarsProps) {
  const highest = Math.max(...rows.map((row) => row.amount));

  return (
    <RankedCard title={title} description={description} className={className}>
      <ul aria-label={title} className="grid flex-1 content-between gap-3.5">
        {rows.map(({ name, detail, value, amount }) => (
          <li key={name} className="grid gap-1.5">
            <span className="flex items-baseline gap-2">
              <span className="truncate font-medium">{name}</span>
              <span className="text-xs whitespace-nowrap text-muted-foreground">{detail}</span>
              <span className="ml-auto font-medium tabular-nums">{value}</span>
            </span>
            <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-chart-1 transition-[width] duration-500 ease-out motion-reduce:transition-none"
                style={{ width: `${(amount / highest) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="text-muted-foreground">Nothing to show for this selection.</p>}
    </RankedCard>
  );
}

type RankedBarsSkeletonProps = { title: string; description: string; count: number; className?: string };

export function RankedBarsSkeleton({ title, description, count, className }: RankedBarsSkeletonProps) {
  return (
    <RankedCard title={title} description={description} className={className}>
      <div className="grid flex-1 content-between gap-3.5">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="grid gap-1.5">
            <span className="flex justify-between">
              <TextSkeleton>Handlebar bag, 9 L</TextSkeleton>
              <TextSkeleton>$8,280</TextSkeleton>
            </span>
            <Skeleton className="h-1.5 rounded-full" />
          </div>
        ))}
      </div>
    </RankedCard>
  );
}

type RankedCardProps = { title: string; description: string; className?: string; children: ReactNode };

function RankedCard({ title, description, className, children }: RankedCardProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col">{children}</CardContent>
    </Card>
  );
}
