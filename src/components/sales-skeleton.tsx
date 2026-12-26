import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TextSkeleton } from "./text-skeleton";

const STATS = [
  { label: "Sales", value: "$45,951", note: "+ 16% vs the 30 days before" },
  { label: "Orders", value: "356", note: "+ 16% vs the 30 days before" },
  { label: "Average order", value: "$129", note: "+ 16% vs the 30 days before" },
  { label: "Returned", value: "16", note: "4% of orders" },
];

const repeat = (count: number) => Array.from({ length: count }, (_, index) => index);

/** Shows the page's fixed titles at once and shimmers only where numbers will appear. */
export function SalesSkeleton() {
  return (
    <div className="grid gap-4">
      <span role="status" className="sr-only">
        Loading sales
      </span>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {STATS.map(({ label, value, note }) => (
          <Card key={label}>
            <CardHeader>
              <CardDescription>{label}</CardDescription>
              <CardTitle className="text-2xl font-semibold tracking-tight lg:text-3xl">
                <TextSkeleton>{value}</TextSkeleton>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TextSkeleton>{note}</TextSkeleton>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales per day</CardTitle>
          <CardDescription>Compared with the period before</CardDescription>
          <CardAction>
            <Skeleton className="h-8 w-29" />
          </CardAction>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-72" />
        </CardContent>
      </Card>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <div className="grid gap-4">
          <BarsCard title="Best sellers" description="Top 5 products by sales" count={5} />
          <BarsCard title="Channels" description="Share of sales in this period" count={3} />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>
              <TextSkeleton>41 orders to ship</TextSkeleton>
            </CardTitle>
            <CardDescription>All channels, longest wait first</CardDescription>
            <CardAction>
              <Skeleton className="h-7 w-22" />
            </CardAction>
          </CardHeader>
          <CardContent className="divide-y">
            {repeat(8).map((index) => (
              <div key={index} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <span>
                  <span className="block">
                    <TextSkeleton>Jonas Castillo</TextSkeleton>
                  </span>
                  <span className="text-xs">
                    <TextSkeleton>P5681, Dublin</TextSkeleton>
                  </span>
                </span>
                <Skeleton className="ml-auto h-5 w-24 rounded-full" />
                <span className="w-14 text-right">
                  <TextSkeleton>$158</TextSkeleton>
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BarsCard({ title, description, count }: { title: string; description: string; count: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {repeat(count).map((index) => (
          <div key={index} className="grid gap-1.5">
            <span className="flex justify-between">
              <TextSkeleton>Handlebar bag, 9 L</TextSkeleton>
              <TextSkeleton>$8,280</TextSkeleton>
            </span>
            <Skeleton className="h-2 rounded-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
