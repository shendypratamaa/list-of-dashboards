import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { MetricStripSkeleton } from "./metric-strip";
import { COLUMN_CLASSES, PAGE_SIZE } from "./orders-table";
import { RailLayout } from "./page-layout";
import { RankedBarsSkeleton } from "./ranked-bars";
import { TextSkeleton } from "./text-skeleton";

const metric = (value: string, count: string, note: string) => ({
  value,
  label: value,
  number: <TextSkeleton>{count}</TextSkeleton>,
  note: <TextSkeleton>{note}</TextSkeleton>,
});

const METRICS = [
  { ...metric("To ship", "41", "$5,881 in orders"), badge: <Skeleton className="h-5 w-12 rounded-full" /> },
  metric("Shipped", "76", "$9,605 in orders"),
  metric("Delivered", "1,543", "$199,605 in orders"),
  metric("Returned", "78", "$9,605 in orders"),
  metric("All", "1,738", "$219,605 in orders"),
];

const COLUMNS = [
  { id: "id", header: "Order", sample: "P5681" },
  { id: "customer", header: "Customer", sample: "Jonas Castillo" },
  { id: "items", header: "Items", sample: "1 × Roll-top pannier, 22 L" },
  { id: "channel", header: "Channel", sample: "Marketplace" },
  { id: "placedOn", header: "Date", sample: "Dec 16" },
  { id: "status", header: "Status", sample: "To ship now" },
  { id: "total", header: "Total", sample: "$158" },
];

export const RAIL_ROWS = 8;

export function OrdersSkeleton() {
  return (
    <RailLayout
      rail={
        <>
          <RankedBarsSkeleton
            title="Products"
            description="Units in the orders shown"
            count={RAIL_ROWS}
            className="flex-1"
          />
          <RankedBarsSkeleton title="Cities" description="Orders per city" count={RAIL_ROWS} className="flex-1" />
        </>
      }
    >
      <span role="status" className="sr-only">
        Loading orders
      </span>
      <Card className="py-0">
        <MetricStripSkeleton metrics={METRICS} />
      </Card>
      <Card className="flex-1 gap-0 py-0">
        <div className="flex flex-wrap gap-2 border-b p-4">
          <Skeleton className="h-8 w-full sm:w-auto sm:max-w-72 sm:flex-1" />
          <Skeleton className="h-8 w-30" />
          <Skeleton className="ml-auto h-8 w-28" />
        </div>
        <div className="flex-1">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                {COLUMNS.map(({ id, header }) => (
                  <TableHead key={id} className={cn("sm:px-4", COLUMN_CLASSES[id])}>
                    <span className="pr-5 text-[0.8rem]">{header}</span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: PAGE_SIZE }, (_, row) => (
                <TableRow key={row}>
                  {COLUMNS.map(({ id, sample }) => (
                    <TableCell key={id} className={cn("h-[3.3125rem] sm:px-4", COLUMN_CLASSES[id])}>
                      <TextSkeleton>{sample}</TextSkeleton>
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between border-t px-4 py-3 text-sm">
          <TextSkeleton>41 orders, page 1 of 4</TextSkeleton>
          <Skeleton className="h-7 w-38" />
        </div>
      </Card>
    </RailLayout>
  );
}
