import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MetricStripSkeleton } from "./metric-strip";
import { BlockRow, RailLayout } from "./page-layout";
import { RankedBarsSkeleton } from "./ranked-bars";
import { QueueCard } from "./shipping-queue";
import { TextSkeleton } from "./text-skeleton";

export const BLOCK_ROWS = 7;
export const BEST_SELLERS = { title: "Best sellers", description: `Top ${BLOCK_ROWS} products by sales` };
export const TOP_CITIES = { title: "Top cities", description: `Top ${BLOCK_ROWS} cities by sales` };

const text = (sample: string) => <TextSkeleton>{sample}</TextSkeleton>;
const changeBadge = <Skeleton className="h-5 w-14 rounded-full" />;
const comparison = text("vs the 30 days before");

const METRICS = [
  { value: "sales", label: "Sales", number: text("$45,951"), badge: changeBadge, note: comparison },
  { value: "orders", label: "Orders", number: text("356"), badge: changeBadge, note: comparison },
  { value: "average", label: "Average order", number: text("$129"), badge: changeBadge, note: comparison },
  { value: "returned", label: "Returned", number: text("16"), note: text("4% of orders") },
];

/** Shows the page's fixed titles at once and shimmers only where numbers will appear. */
export function SalesSkeleton() {
  return (
    <RailLayout rail={<QueueSkeleton />}>
      <span role="status" className="sr-only">
        Loading sales
      </span>
      <Card className="flex-1 gap-0 py-0">
        <MetricStripSkeleton metrics={METRICS} />
        <CardContent className="flex flex-1 flex-col gap-4 border-t py-4">
          <Skeleton className="ml-auto h-8 w-29" />
          <Skeleton className="min-h-80 flex-1" />
        </CardContent>
      </Card>
      <BlockRow>
        <Card>
          <CardHeader>
            <CardTitle>Channels</CardTitle>
            <CardDescription>Where the sales come from</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col gap-3">
            <Skeleton className="h-10 rounded-lg" />
            <div className="flex flex-1 flex-col divide-y">
              {[0, 1, 2].map((index) => (
                <span key={index} className="flex min-h-13 flex-1 items-center justify-between">
                  {text("Marketplace orders")}
                  {text("$8,280")}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
        <RankedBarsSkeleton {...BEST_SELLERS} count={BLOCK_ROWS} />
        <RankedBarsSkeleton {...TOP_CITIES} count={BLOCK_ROWS} />
      </BlockRow>
    </RailLayout>
  );
}

const QUEUE_ROWS = 24;

function QueueSkeleton() {
  return (
    <QueueCard title={text("41 orders to ship")} action={<Skeleton className="h-8 w-full" />}>
      <span className="block px-2 py-1.5 text-xs">{text("Late 6")}</span>
      {Array.from({ length: QUEUE_ROWS }, (_, index) => (
        <div key={index} className="flex h-12 items-center justify-between px-2">
          <span>
            <span className="block">{text("Jonas Castillo")}</span>
            <span className="block text-xs">{text("P5681, waiting 4 days")}</span>
          </span>
          {text("$158")}
        </div>
      ))}
    </QueueCard>
  );
}
