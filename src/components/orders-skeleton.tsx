import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { COLUMN_CLASSES, PAGE_SIZE } from "./orders-table";
import { StatCardSkeleton } from "./stat-card";
import { TextSkeleton } from "./text-skeleton";

const STATS = [
  { label: "To ship", value: "41", note: "$5,481 in orders" },
  { label: "Late", value: "11", note: "Waiting 3+ days" },
  { label: "On the way", value: "60", note: "$8,481 in orders" },
  { label: "Returned", value: "16", note: "$1,981 in 30 days" },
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

export function OrdersSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4">
      <span role="status" className="sr-only">
        Loading orders
      </span>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {STATS.map((stat) => (
          <StatCardSkeleton key={stat.label} {...stat} />
        ))}
      </div>
      <Skeleton className="h-8 w-141 max-w-full" />
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-8 w-full sm:w-auto sm:max-w-72 sm:flex-1" />
        <Skeleton className="h-8 w-30" />
        <Skeleton className="ml-auto h-8 w-28" />
      </div>
      <div className="overflow-hidden rounded-lg border">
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
      <div className="flex h-7 items-center justify-between text-sm">
        <TextSkeleton>41 orders, page 1 of 4</TextSkeleton>
        <Skeleton className="h-7 w-38" />
      </div>
    </div>
  );
}
