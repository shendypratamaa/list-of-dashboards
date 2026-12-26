import type { Day } from "./dates";

export const CHANNELS = ["Web shop", "Marketplace", "Bike shops"] as const;
export type Channel = (typeof CHANNELS)[number];

export const CARRIERS = ["DHL", "UPS", "FedEx"] as const;
export type Carrier = (typeof CARRIERS)[number];

export type Shipment = { carrier: Carrier; trackingNumber: string };

/** Only orders that left the warehouse can carry a shipment. */
export type Fulfillment =
  | { status: "to-ship" }
  | { status: "shipped"; shipment: Shipment }
  | { status: "delivered"; shipment: Shipment }
  | { status: "returned"; shipment: Shipment };

export type OrderStatus = Fulfillment["status"];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  "to-ship": "To ship",
  shipped: "Shipped",
  delivered: "Delivered",
  returned: "Returned",
};

export type OrderLine = { product: string; quantity: number; unitCents: number };

export type Order = {
  id: string;
  placedOn: Day;
  customer: string;
  city: string;
  channel: Channel;
  lines: OrderLine[];
  fulfillment: Fulfillment;
};

export function orderTotal(order: Order): number {
  return order.lines.reduce((sum, line) => sum + line.quantity * line.unitCents, 0);
}

export function shipOrder(orders: Order[], id: string, shipment: Shipment): Order[] {
  return orders.map((order) =>
    order.id === id && order.fulfillment.status === "to-ship"
      ? { ...order, fulfillment: { status: "shipped", shipment } }
      : order,
  );
}

export type OrderFilter = { status: OrderStatus | "all"; search: string };

export function filterOrders(orders: Order[], filter: OrderFilter): Order[] {
  const search = filter.search.trim().toLowerCase();
  return orders.filter(
    (order) =>
      (filter.status === "all" || order.fulfillment.status === filter.status) &&
      [order.id, order.customer, order.city].some((text) => text.toLowerCase().includes(search)),
  );
}
