"use client";

import { useMemo, useState } from "react";
import { filterOrders, STATUS_LABELS, type OrderFilter, type OrderStatus } from "@/lib/orders";
import { OrderPanel } from "./order-panel";
import { useOrders } from "./orders-provider";
import { OrdersTable } from "./orders-table";
import { SiteHeader } from "./site-header";

const STATUSES: OrderFilter["status"][] = ["to-ship", "shipped", "delivered", "returned", "all"];
const statusLabel = (status: OrderStatus | "all") => (status === "all" ? "All" : STATUS_LABELS[status]);

export function OrdersView() {
  const { orders, ship } = useOrders();
  const [filter, setFilter] = useState<OrderFilter>({ status: "to-ship", search: "" });
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const visible = useMemo(() => filterOrders(orders, filter), [orders, filter]);
  const openOrder = orders.find((order) => order.id === openId);

  return (
    <>
      <SiteHeader current="Orders" />
      <main className="mx-auto w-full max-w-6xl px-5 pt-10 sm:px-8">
        <h1 className="text-3xl font-bold">Orders</h1>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <fieldset className="flex flex-wrap gap-1.5">
            <legend className="sr-only">Status</legend>
            {STATUSES.map((status) => (
              <label
                key={status}
                className="cursor-pointer rounded-full px-4 py-1.5 has-checked:bg-pine has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-webbing not-has-checked:hover:bg-line"
              >
                <input
                  type="radio"
                  name="status"
                  className="sr-only"
                  checked={filter.status === status}
                  onChange={() => setFilter({ ...filter, status })}
                />
                {statusLabel(status)}
              </label>
            ))}
          </fieldset>
          <label className="w-full sm:w-72">
            <span className="mb-1 block text-sm text-ink-soft">Search by order, customer or city</span>
            <input
              type="search"
              value={filter.search}
              onChange={(event) => setFilter({ ...filter, search: event.target.value })}
              className="w-full rounded border border-ink-soft bg-white px-3 py-2"
            />
          </label>
        </div>

        <p role="status" className="mt-5 min-h-6 font-semibold text-moss">
          {notice}
        </p>
        <OrdersTable orders={visible} onOpen={setOpenId} />
      </main>

      {openOrder && (
        <OrderPanel
          key={openOrder.id}
          order={openOrder}
          onClose={() => setOpenId(null)}
          onShip={(shipment) => {
            ship(openOrder.id, shipment);
            setNotice(`Order ${openOrder.id} marked as shipped with ${shipment.carrier}.`);
            setOpenId(null);
          }}
        />
      )}
    </>
  );
}
