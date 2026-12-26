"use client";

import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableFooter, TableRow } from "@/components/ui/table";
import { formatDay, formatMoney } from "@/lib/format";
import { orderTotal, type Order, type Shipment } from "@/lib/orders";
import { OrderSteps } from "./order-steps";
import { ShipmentForm } from "./shipment-form";
import { StatusBadge } from "./status-badge";

type OnShip = (id: string, shipment: Shipment) => void;

/** Stays beside the list on wide screens. */
export function OrderPanel({ order, onShip }: { order: Order; onShip: OnShip }) {
  return (
    <Card aria-label="Order details" role="region">
      {/* The key replays the motion when another order is chosen. */}
      <div key={order.id} className="flex animate-in flex-col gap-4 duration-300 fade-in-0 slide-in-from-right-2">
        <CardHeader>
          <CardTitle>Order {order.id}</CardTitle>
          <CardDescription>{describeOrder(order)}</CardDescription>
          <CardAction>
            <StatusBadge status={order.fulfillment.status} />
          </CardAction>
        </CardHeader>
        <CardContent>
          <OrderBody order={order} onShip={onShip} />
        </CardContent>
      </div>
    </Card>
  );
}

type OrderSheetProps = { order: Order | undefined; onClose: () => void; onShip: OnShip };

/** Slides in when there is no room beside the list. */
export function OrderSheet({ order, onClose, onShip }: OrderSheetProps) {
  return (
    <Sheet open={order !== undefined} onOpenChange={(open) => !open && onClose()}>
      {order && (
        <SheetContent className="overflow-y-auto data-[side=right]:w-full">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2 text-lg">
              Order {order.id} <StatusBadge status={order.fulfillment.status} />
            </SheetTitle>
            <SheetDescription>{describeOrder(order)}</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-6">
            <OrderBody order={order} onShip={onShip} />
          </div>
        </SheetContent>
      )}
    </Sheet>
  );
}

const describeOrder = (order: Order) => `Ordered ${formatDay(order.placedOn)}. Channel: ${order.channel}`;

function OrderBody({ order, onShip }: { order: Order; onShip: OnShip }) {
  return (
    <div className="grid gap-6">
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
                <TableCell className="text-right">{formatMoney(line.quantity * line.unitPrice)}</TableCell>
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
        <ShipmentForm key={order.id} onSubmit={(shipment) => onShip(order.id, shipment)} />
      ) : (
        <dl>
          <dt className="text-muted-foreground">Sent with {order.fulfillment.shipment.carrier}</dt>
          <dd className="font-medium">{order.fulfillment.shipment.trackingNumber}</dd>
        </dl>
      )}
    </div>
  );
}
