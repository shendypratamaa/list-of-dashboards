import type { ReactNode } from "react";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TextSkeleton } from "./text-skeleton";

export type Stat = { label: string; value: ReactNode; badge?: ReactNode; headline: ReactNode; note: ReactNode };
export type StatWithTrend = Stat & { trend: ReactNode };

/** Same structure and sizes as the section cards in shadcn's dashboard block. */
export function StatCards({ stats }: { stats: StatWithTrend[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs @lg/main:grid-cols-2 @5xl/main:grid-cols-4 dark:*:data-[slot=card]:bg-card">
      {stats.map(({ label, value, badge, trend, headline, note }) => (
        <Card key={label} className="@container/card">
          <CardHeader>
            <CardDescription>{label}</CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              <FadeOnChange value={value} />
            </CardTitle>
            {badge && <CardAction>{badge}</CardAction>}
          </CardHeader>
          <CardContent>{trend}</CardContent>
          <CardFooter className="flex-1 flex-col items-start gap-1.5 text-sm">
            <div className="font-medium">{headline}</div>
            <div className="text-muted-foreground">{note}</div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

/** The same numbers in one flat card, for pages where something else comes first. */
export function StatStrip({ stats }: { stats: Stat[] }) {
  return (
    <Card className="grid gap-0 overflow-hidden py-0 @lg/main:grid-cols-2 @5xl/main:grid-cols-4">
      {stats.map(({ label, value, badge, headline }) => (
        <div
          key={label}
          className="-mb-px -ml-px grid content-start gap-1 border-b border-l px-4 py-3"
        >
          <span className="flex min-h-5 items-center justify-between gap-2 text-sm text-muted-foreground">
            {label}
            {badge}
          </span>
          <span className="text-2xl font-semibold tabular-nums">{value}</span>
          <span className="text-sm text-muted-foreground">{headline}</span>
        </div>
      ))}
    </Card>
  );
}

export function StatCardsSkeleton({ labels }: { labels: string[] }) {
  return (
    <StatCards
      stats={labels.map((label) => ({
        label,
        value: <TextSkeleton>Rp 7.25B</TextSkeleton>,
        trend: <Skeleton className="h-10" />,
        headline: <TextSkeleton>Up from Rp 5,512,000,000</TextSkeleton>,
        note: <TextSkeleton>Compared with the 30 days before</TextSkeleton>,
      }))}
    />
  );
}

/** The key restarts the fade when a filter changes the number. */
export function FadeOnChange({ value }: { value: ReactNode }) {
  return (
    <span key={typeof value === "string" ? value : undefined} className="inline-block animate-in duration-300 fade-in-0">
      {value}
    </span>
  );
}
