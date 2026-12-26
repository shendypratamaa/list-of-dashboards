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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { daysBetween } from "@/lib/dates";
import { formatDay, formatMoney, plural } from "@/lib/format";
import { isLate, orderTotal, type Order } from "@/lib/orders";
import { TODAY } from "@/lib/sample-orders";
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
  helper.accessor("customer", { header: "Customer", cell: (cell) => <CustomerCell order={cell.row.original} /> }),
  helper.accessor((order) => order.lines[0].product, {
    id: "items",
    header: "Items",
    cell: (cell) => <ItemsCell order={cell.row.original} />,
  }),
  helper.accessor("channel", { header: "Channel" }),
  helper.accessor("placedOn", { header: "Date", cell: (cell) => <DateCell order={cell.row.original} /> }),
  helper.accessor((order) => order.fulfillment.status, {
    id: "status",
    header: "Status",
    cell: (cell) => <StatusBadge status={cell.getValue()} />,
  }),
  helper.accessor(orderTotal, { id: "total", header: "Total", cell: (cell) => formatMoney(cell.getValue()) }),
]);

export const COLUMN_CLASSES: Record<string, string> = {
  items: "hidden min-[1400px]:table-cell",
  channel: "hidden 2xl:table-cell",
  status: "hidden lg:table-cell",
  total: "text-right font-medium tabular-nums",
};

const SORT_ICONS = { asc: ArrowUpIcon, desc: ArrowDownIcon, none: ChevronsUpDownIcon };
const ARIA_SORT = { asc: "ascending", desc: "descending", none: "none" } as const;

export const PAGE_SIZE = 13;

type OrdersTableProps = { orders: Order[]; newestFirst: boolean; onOpen: (id: string) => void };

export function OrdersTable({ orders, newestFirst, onOpen }: OrdersTableProps) {
  const table = useTable({
    features,
    columns,
    data: orders,
    getRowId: (order) => order.id,
    enableSortingRemoval: false,
    initialState: {
      sorting: [{ id: "placedOn", desc: newestFirst }],
      pagination: { pageIndex: 0, pageSize: PAGE_SIZE },
    },
  });

  if (orders.length === 0) {
    return (
      <p className="flex flex-1 items-center justify-center p-10 text-center text-sm text-muted-foreground">
        No orders match. Try another status or a shorter search.
      </p>
    );
  }

  return (
    <div className="flex flex-1 animate-in flex-col duration-300 fade-in-0">
      <div className="flex-1">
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
              <TableRow key={row.id} onClick={() => onOpen(row.id)} className="cursor-pointer">
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className={cn("sm:px-4", COLUMN_CLASSES[cell.column.id])}>
                    {cell.column.id === "id" ? (
                      <Button variant="link" size="sm" aria-label={`Open order ${row.id}`} className="px-0 underline">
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

      <div className="flex items-center justify-between gap-4 border-t px-4 py-3 text-sm text-muted-foreground">
        <p>
          {orders.length.toLocaleString("en-US")} {orders.length === 1 ? "order" : "orders"}, page{" "}
          {table.state.pagination.pageIndex + 1} of {table.getPageCount()}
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

function CustomerCell({ order }: { order: Order }) {
  const initials = order.customer
    .replace(/^The /, "")
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <span className="flex items-center gap-3">
      <Avatar aria-hidden className="hidden sm:flex">
        <AvatarFallback className="text-xs">{initials}</AvatarFallback>
      </Avatar>
      <span className="grid min-w-0">
        <span className="truncate font-medium">{order.customer}</span>
        <span className="text-xs text-muted-foreground">{order.city}</span>
      </span>
    </span>
  );
}

function ItemsCell({ order }: { order: Order }) {
  const [first] = order.lines;
  const units = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  const others = units - first.quantity;

  return (
    <span className="grid">
      <span>
        {first.quantity} × {first.product}
      </span>
      {others > 0 && <span className="text-xs text-muted-foreground">and {plural(others, "more item")}</span>}
    </span>
  );
}

function DateCell({ order }: { order: Order }) {
  const days = daysBetween(order.placedOn, TODAY);

  return (
    <span className="grid">
      <span>{formatDay(order.placedOn)}</span>
      {order.fulfillment.status === "to-ship" && (
        <span
          className={cn("text-xs", isLate(order, TODAY) ? "font-medium text-destructive" : "text-muted-foreground")}
        >
          {days === 0 ? "Today" : `${plural(days, "day")} ago`}
        </span>
      )}
    </span>
  );
}
