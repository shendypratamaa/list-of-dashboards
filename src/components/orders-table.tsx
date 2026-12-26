"use client";

import {
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { ArrowDownIcon, ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon, ChevronsUpDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDay, formatMoney, plural } from "@/lib/format";
import { orderTotal, type Order } from "@/lib/orders";
import { cn } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

const helper = createColumnHelper<typeof features, Order>();
const columns = helper.columns([
  helper.accessor("id", { header: "Order" }),
  helper.accessor("placedOn", { header: "Date", cell: (cell) => formatDay(cell.getValue()) }),
  helper.accessor("customer", { header: "Customer" }),
  helper.accessor("city", { header: "City" }),
  helper.accessor("channel", { header: "Channel" }),
  helper.accessor((order) => order.fulfillment.status, {
    id: "status",
    header: "Status",
    cell: (cell) => <StatusBadge status={cell.getValue()} />,
  }),
  helper.accessor(orderTotal, { id: "total", header: "Total", cell: (cell) => formatMoney(cell.getValue()) }),
]);

export const COLUMN_CLASSES: Record<string, string> = {
  customer: "max-w-32 truncate sm:max-w-none",
  city: "hidden lg:table-cell",
  channel: "hidden md:table-cell",
  status: "hidden sm:table-cell",
  total: "text-right tabular-nums",
};

const SORT_ICONS = { asc: ArrowUpIcon, desc: ArrowDownIcon, none: ChevronsUpDownIcon };
const ARIA_SORT = { asc: "ascending", desc: "descending", none: "none" } as const;

export const PAGE_SIZE = 12;

export function OrdersTable({ orders, onOpen }: { orders: Order[]; onOpen: (id: string) => void }) {
  const table = useTable({
    features,
    columns,
    data: orders,
    getRowId: (order) => order.id,
    enableSortingRemoval: false,
    initialState: { sorting: [{ id: "placedOn", desc: false }], pagination: { pageIndex: 0, pageSize: PAGE_SIZE } },
  });

  if (orders.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
        No orders match. Try another status or a shorter search.
      </p>
    );
  }

  return (
    <div className="grid animate-in gap-4 duration-300 fade-in-0">
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="bg-muted/50">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const direction = header.column.getIsSorted() || "none";
                  const SortIcon = SORT_ICONS[direction];
                  const isTotal = header.column.id === "total";
                  return (
                    <TableHead
                      key={header.id}
                      aria-sort={ARIA_SORT[direction]}
                      className={cn("sm:px-4", COLUMN_CLASSES[header.column.id])}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={header.column.getToggleSortingHandler()}
                        className={isTotal ? "-mr-2.5 flex-row-reverse" : "-ml-2.5"}
                      >
                        <table.FlexRender header={header} />
                        <SortIcon aria-hidden className={cn(direction === "none" && "text-muted-foreground/60")} />
                      </Button>
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className={cn("sm:px-4", COLUMN_CLASSES[cell.column.id])}>
                    {cell.column.id === "id" ? (
                      <Button
                        variant="link"
                        size="sm"
                        aria-label={`Open order ${row.id}`}
                        onClick={() => onOpen(row.id)}
                        className="px-0 underline"
                      >
                        <table.FlexRender cell={cell} />
                      </Button>
                    ) : (
                      <table.FlexRender cell={cell} />
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>
          {plural(orders.length, "order")}, page {table.state.pagination.pageIndex + 1} of {table.getPageCount()}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeftIcon data-icon="inline-start" />
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
            Next
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </div>
  );
}
