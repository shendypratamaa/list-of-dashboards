"use client";

import { CircleCheckIcon, SearchIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { filterOrders, STATUS_LABELS, type OrderFilter } from "@/lib/orders";
import { FilterSelect } from "./filter-select";
import { OrderSheet } from "./order-sheet";
import { useOrders } from "./orders-provider";
import { OrdersSkeleton } from "./orders-skeleton";
import { OrdersTable } from "./orders-table";
import { PageHeader } from "./page-header";

const STATUS_OPTIONS: { value: OrderFilter["status"]; label: string }[] = [
  { value: "to-ship", label: STATUS_LABELS["to-ship"] },
  { value: "shipped", label: STATUS_LABELS.shipped },
  { value: "delivered", label: STATUS_LABELS.delivered },
  { value: "returned", label: STATUS_LABELS.returned },
  { value: "all", label: "All orders" },
];

export function OrdersView() {
  const { orders, ship } = useOrders();
  const [filter, setFilter] = useState<OrderFilter>({ status: "to-ship", search: "" });
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const visible = useMemo(() => orders && filterOrders(orders, filter), [orders, filter]);

  return (
    <>
      <PageHeader title="Orders" />
      <div className="grid gap-4 p-4 lg:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-72">
            <SearchIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              aria-label="Search orders"
              placeholder="Search order, customer or city"
              value={filter.search}
              onChange={(event) => setFilter({ ...filter, search: event.target.value })}
              className="pl-8"
            />
          </div>
          <FilterSelect
            label="Status"
            value={filter.status}
            options={STATUS_OPTIONS}
            onChange={(status) => setFilter({ ...filter, status })}
          />
          <p role="status" className="flex items-center gap-1.5 text-sm sm:ml-auto">
            {notice && (
              <>
                <CircleCheckIcon aria-hidden className="size-4 text-chart-1" />
                {notice}
              </>
            )}
          </p>
        </div>
        {visible ? <OrdersTable orders={visible} onOpen={setOpenId} /> : <OrdersSkeleton />}
      </div>

      <OrderSheet
        order={orders?.find((order) => order.id === openId)}
        onClose={() => setOpenId(null)}
        onShip={(id, shipment) => {
          ship(id, shipment);
          setNotice(`Order ${id} marked as shipped with ${shipment.carrier}.`);
          setOpenId(null);
        }}
      />
    </>
  );
}
