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
import { formatDay, formatMoney, plural } from "@/lib/format";
import { orderTotal, STATUS_LABELS, type Order } from "@/lib/orders";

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
  helper.accessor((order) => STATUS_LABELS[order.fulfillment.status], { id: "status", header: "Status" }),
  helper.accessor(orderTotal, { id: "total", header: "Total", cell: (cell) => formatMoney(cell.getValue()) }),
]);

const COLUMN_CLASSES: Record<string, string> = {
  placedOn: "whitespace-nowrap",
  city: "hidden lg:table-cell",
  channel: "hidden md:table-cell",
  status: "hidden sm:table-cell",
  total: "text-right",
};

const ARIA_SORT = { asc: "ascending", desc: "descending" } as const;

export function OrdersTable({ orders, onOpen }: { orders: Order[]; onOpen: (id: string) => void }) {
  const table = useTable({
    features,
    columns,
    data: orders,
    getRowId: (order) => order.id,
    enableSortingRemoval: false,
    initialState: { sorting: [{ id: "placedOn", desc: false }], pagination: { pageIndex: 0, pageSize: 12 } },
  });

  if (orders.length === 0) {
    return <p className="rounded-lg bg-white p-8">No orders match. Try another status or a shorter search.</p>;
  }

  return (
    <>
      <div className="overflow-hidden rounded-lg bg-white">
        <table className="w-full text-left max-sm:text-[0.95rem]">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id} className="border-b border-line text-sm text-ink-soft">
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={sorted ? ARIA_SORT[sorted] : "none"}
                      className={`px-3 font-medium sm:px-5 ${COLUMN_CLASSES[header.column.id] ?? ""}`}
                    >
                      <button
                        type="button"
                        onClick={header.column.getToggleSortingHandler()}
                        className="relative cursor-pointer py-3 hover:text-ink"
                      >
                        <table.FlexRender header={header} />
                        <span aria-hidden className="absolute left-full pl-0.5">
                          {sorted === "asc" ? "↑" : sorted === "desc" ? "↓" : ""}
                        </span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-b border-line last:border-0 hover:bg-mist/60">
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className={`px-3 py-3 sm:px-5 ${COLUMN_CLASSES[cell.column.id] ?? ""}`}>
                    {cell.column.id === "id" ? (
                      <button
                        type="button"
                        aria-label={`Open order ${row.id}`}
                        onClick={() => onOpen(row.id)}
                        className="cursor-pointer font-semibold text-moss underline underline-offset-4 hover:text-ink"
                      >
                        <table.FlexRender cell={cell} />
                      </button>
                    ) : (
                      <table.FlexRender cell={cell} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-ink-soft">
          {plural(orders.length, "order")}, page {table.state.pagination.pageIndex + 1} of {table.getPageCount()}
        </p>
        <div className="flex gap-2">
          <PageButton label="Previous" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()} />
          <PageButton label="Next" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()} />
        </div>
      </div>
    </>
  );
}

function PageButton({ label, disabled, onClick }: { label: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="cursor-pointer rounded border border-ink-soft px-4 py-1.5 hover:bg-white disabled:cursor-default disabled:border-line disabled:text-ink-soft disabled:hover:bg-transparent"
    >
      {label}
    </button>
  );
}
