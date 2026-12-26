import { daysBetween, type Day } from "./dates";

export const CHANNELS = ["Web shop", "Marketplace", "Business"] as const;
export type Channel = (typeof CHANNELS)[number];

export const CARRIERS = ["JNE", "J&T", "SiCepat"] as const;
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

export type OrderLine = { product: string; quantity: number; unitPrice: number };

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
  return order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
}

export function shipOrder(orders: Order[], id: string, shipment: Shipment): Order[] {
  return orders.map((order) =>
    order.id === id && order.fulfillment.status === "to-ship"
      ? { ...order, fulfillment: { status: "shipped", shipment } }
      : order,
  );
}

export type OrderFilter = { status: OrderStatus | "all"; channel: Channel | "all"; search: string };

export function filterOrders(orders: Order[], filter: OrderFilter): Order[] {
  const search = filter.search.trim().toLowerCase();
  return orders.filter(
    (order) =>
      (filter.status === "all" || order.fulfillment.status === filter.status) &&
      (filter.channel === "all" || order.channel === filter.channel) &&
      [order.id, order.customer, order.city].some((text) => text.toLowerCase().includes(search)),
  );
}

export type StatusTotals = Record<OrderStatus | "all", { count: number; amount: number }>;

export function totalsByStatus(orders: Order[]): StatusTotals {
  const none = () => ({ count: 0, amount: 0 });
  const totals: StatusTotals = {
    "to-ship": none(),
    shipped: none(),
    delivered: none(),
    returned: none(),
    all: none(),
  };
  for (const order of orders) {
    const amount = orderTotal(order);
    for (const total of [totals[order.fulfillment.status], totals.all]) {
      total.count += 1;
      total.amount += amount;
    }
  }
  return totals;
}

/** An order that has waited this many days is late. */
export const LATE_AFTER_DAYS = 3;

export function isLate(order: Order, today: Day): boolean {
  return order.fulfillment.status === "to-ship" && daysBetween(order.placedOn, today) >= LATE_AFTER_DAYS;
}
