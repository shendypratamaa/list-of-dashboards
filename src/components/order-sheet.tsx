"use client";

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableFooter, TableRow } from "@/components/ui/table";
import { formatDay, formatMoney } from "@/lib/format";
import { orderTotal, type Order, type Shipment } from "@/lib/orders";
import { OrderSteps } from "./order-steps";
import { ShipmentForm } from "./shipment-form";
import { StatusBadge } from "./status-badge";

type OrderSheetProps = {
  order: Order | undefined;
  onClose: () => void;
  onShip: (id: string, shipment: Shipment) => void;
};

export function OrderSheet({ order, onClose, onShip }: OrderSheetProps) {
  return (
    <Sheet open={order !== undefined} onOpenChange={(open) => !open && onClose()}>
      {order && (
        <SheetContent className="overflow-y-auto data-[side=right]:w-full">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2 text-lg">
              Order {order.id} <StatusBadge status={order.fulfillment.status} />
            </SheetTitle>
            <SheetDescription>
              Ordered {formatDay(order.placedOn)}. Channel: {order.channel}
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-6 px-4 pb-6">
            <OrderSteps status={order.fulfillment.status} />
            <dl>
              <dt className="text-muted-foreground">Customer</dt>
              <dd className="font-medium">
                {order.customer}, {order.city}
              </dd>
            </dl>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableBody>
                  {order.lines.map((line) => (
                    <TableRow key={line.product}>
                      <TableCell>
                        {line.quantity} × {line.product}
                      </TableCell>
                      <TableCell className="text-right">{formatMoney(line.quantity * line.unitCents)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableFooter>
                  <TableRow>
                    <TableCell>Total</TableCell>
                    <TableCell className="text-right">{formatMoney(orderTotal(order))}</TableCell>
                  </TableRow>
                </TableFooter>
              </Table>
            </div>
            {order.fulfillment.status === "to-ship" ? (
              <ShipmentForm onSubmit={(shipment) => onShip(order.id, shipment)} />
            ) : (
              <dl>
                <dt className="text-muted-foreground">Sent with {order.fulfillment.shipment.carrier}</dt>
                <dd className="font-medium">{order.fulfillment.shipment.trackingNumber}</dd>
              </dl>
            )}
          </div>
        </SheetContent>
      )}
    </Sheet>
  );
}
