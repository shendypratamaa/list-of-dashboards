import { addDays, daysBetween, type Day } from "./dates";
import { CHANNELS, orderTotal, type Channel, type Order } from "./orders";

export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];

export type SalesFilter = { period: Period; channel: Channel | "all" };

export type SalesPoint = { day: Day; cents: number; previousDay: Day; previousCents: number };
export type ProductSales = { product: string; units: number; cents: number };
export type ChannelSales = { channel: Channel; cents: number; share: number };

export type SalesSummary = {
  cents: number;
  previousCents: number;
  orderCount: number;
  averageCents: number;
  returnedCount: number;
  points: SalesPoint[];
  products: ProductSales[];
  channels: ChannelSales[];
};

/** Counts every order placed in the period, including orders returned later. */
export function summarizeSales(orders: Order[], filter: SalesFilter, today: Day): SalesSummary {
  const { period } = filter;
  const points: SalesPoint[] = Array.from({ length: period }, (_, index) => {
    const day = addDays(today, index - period + 1);
    return { day, cents: 0, previousDay: addDays(day, -period), previousCents: 0 };
  });
  const products = new Map<string, ProductSales>();
  const byChannel = new Map<Channel, number>();
  let cents = 0;
  let previousCents = 0;
  let orderCount = 0;
  let returnedCount = 0;

  for (const order of orders) {
    if (filter.channel !== "all" && order.channel !== filter.channel) continue;
    const age = daysBetween(order.placedOn, today);
    if (age < 0 || age >= period * 2) continue;
    const total = orderTotal(order);

    if (age >= period) {
      points[period * 2 - 1 - age].previousCents += total;
      previousCents += total;
      continue;
    }

    points[period - 1 - age].cents += total;
    cents += total;
    orderCount += 1;
    if (order.fulfillment.status === "returned") returnedCount += 1;
    byChannel.set(order.channel, (byChannel.get(order.channel) ?? 0) + total);
    for (const line of order.lines) {
      const sales = products.get(line.product) ?? { product: line.product, units: 0, cents: 0 };
      sales.units += line.quantity;
      sales.cents += line.quantity * line.unitCents;
      products.set(line.product, sales);
    }
  }

  return {
    cents,
    previousCents,
    orderCount,
    averageCents: orderCount === 0 ? 0 : cents / orderCount,
    returnedCount,
    points,
    products: [...products.values()].sort((a, b) => b.cents - a.cents),
    channels: CHANNELS.filter((channel) => byChannel.has(channel)).map((channel) => {
      const channelCents = byChannel.get(channel) ?? 0;
      return { channel, cents: channelCents, share: channelCents / cents };
    }),
  };
}

export function describeChange(current: number, previous: number): string {
  if (previous === 0) return "with nothing to compare in";
  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent === 0) return "about the same as";
  return percent > 0 ? `${percent}% more than` : `${-percent}% less than`;
}
