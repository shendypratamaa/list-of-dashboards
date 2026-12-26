import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { COLUMN_CLASSES, PAGE_SIZE } from "./orders-table";
import { TextSkeleton } from "./text-skeleton";

const COLUMNS = [
  { id: "id", header: "Order", sample: "P5681" },
  { id: "placedOn", header: "Date", sample: "Dec 16" },
  { id: "customer", header: "Customer", sample: "Jonas Castillo" },
  { id: "city", header: "City", sample: "Copenhagen" },
  { id: "channel", header: "Channel", sample: "Marketplace" },
  { id: "status", header: "Status", sample: "To ship now" },
  { id: "total", header: "Total", sample: "$158" },
];

export function OrdersSkeleton() {
  return (
    <div className="grid gap-4">
      <span role="status" className="sr-only">
        Loading orders
      </span>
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
                  <TableCell key={id} className={cn("h-[2.8125rem] sm:px-4", COLUMN_CLASSES[id])}>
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
