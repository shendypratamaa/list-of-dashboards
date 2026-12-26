import { daysBetween, type Day } from "./dates";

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

export type StatusCounts = Record<OrderStatus | "all", number>;

export function countByStatus(orders: Order[]): StatusCounts {
  const counts: StatusCounts = { "to-ship": 0, shipped: 0, delivered: 0, returned: 0, all: orders.length };
  for (const order of orders) counts[order.fulfillment.status] += 1;
  return counts;
}

/** An order that has waited this many days is late. */
export const LATE_AFTER_DAYS = 3;

export function isLate(order: Order, today: Day): boolean {
  return order.fulfillment.status === "to-ship" && daysBetween(order.placedOn, today) >= LATE_AFTER_DAYS;
}

export type OrderWorkload = {
  toShip: { count: number; cents: number };
  lateCount: number;
  onTheWay: { count: number; cents: number };
  returned: { count: number; cents: number };
};

/** What the shop has to handle now. Returns cover the last 30 days, the rest covers every open order. */
export function summarizeWorkload(orders: Order[], today: Day): OrderWorkload {
  const totals = (group: Order[]) => ({
    count: group.length,
    cents: group.reduce((sum, order) => sum + orderTotal(order), 0),
  });
  const withStatus = (status: OrderStatus) => orders.filter((order) => order.fulfillment.status === status);

  return {
    toShip: totals(withStatus("to-ship")),
    lateCount: orders.filter((order) => isLate(order, today)).length,
    onTheWay: totals(withStatus("shipped")),
    returned: totals(withStatus("returned").filter((order) => daysBetween(order.placedOn, today) < 30)),
  };
}
