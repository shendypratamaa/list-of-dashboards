"use client";

import { useEffect, useRef } from "react";
import { formatDay, formatMoney } from "@/lib/format";
import { orderTotal, STATUS_LABELS, type Order, type Shipment } from "@/lib/orders";
import { ShipmentForm } from "./shipment-form";

type OrderPanelProps = { order: Order; onClose: () => void; onShip: (shipment: Shipment) => void };

export function OrderPanel({ order, onClose, onShip }: OrderPanelProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const { fulfillment } = order;

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="order-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="order-panel m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-white text-ink"
    >
      <div className="flex min-h-full flex-col p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="order-title" className="text-2xl font-bold">
              Order {order.id}
            </h2>
            <p className="mt-1 text-ink-soft">
              {STATUS_LABELS[fulfillment.status]}, ordered {formatDay(order.placedOn)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="cursor-pointer rounded px-2 py-1 underline underline-offset-4"
          >
            Close
          </button>
        </div>

        <p className="mt-6">
          {order.customer}, {order.city}
          <span className="block text-ink-soft">Bought through: {order.channel}</span>
        </p>

        <table className="mt-6 w-full text-left">
          <caption className="sr-only">Items in this order</caption>
          <tbody>
            {order.lines.map((line) => (
              <tr key={line.product} className="border-t border-line">
                <th scope="row" className="py-2.5 font-normal">
                  {line.quantity} × {line.product}
                </th>
                <td className="py-2.5 text-right">{formatMoney(line.quantity * line.unitCents)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-ink font-bold">
              <th scope="row" className="py-2.5">
                Total
              </th>
              <td className="py-2.5 text-right">{formatMoney(orderTotal(order))}</td>
            </tr>
          </tfoot>
        </table>

        <div className="mt-8">
          {fulfillment.status === "to-ship" ? (
            <ShipmentForm onSubmit={onShip} />
          ) : (
            <p>
              Sent with {fulfillment.shipment.carrier}
              <span className="block text-ink-soft">Tracking number {fulfillment.shipment.trackingNumber}</span>
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
