import { orderTotal, STATUS_LABELS, type Order } from "./orders";

const HEADERS = [
  "Order",
  "Date",
  "Customer",
  "City",
  "Channel",
  "Items",
  "Status",
  "Carrier",
  "Tracking number",
  "Total (USD)",
];

const quote = (value: string) => `"${value.replaceAll('"', '""')}"`;

export function ordersToCsv(orders: Order[]): string {
  const rows = orders.map((order) => {
    const shipment = order.fulfillment.status === "to-ship" ? null : order.fulfillment.shipment;
    return [
      order.id,
      order.placedOn,
      order.customer,
      order.city,
      order.channel,
      order.lines.map((line) => `${line.quantity} x ${line.product}`).join("; "),
      STATUS_LABELS[order.fulfillment.status],
      shipment?.carrier ?? "",
      shipment?.trackingNumber ?? "",
      (orderTotal(order) / 100).toFixed(2),
    ];
  });
  return [HEADERS, ...rows].map((row) => row.map(quote).join(",")).join("\r\n");
}
