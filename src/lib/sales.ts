import { addDays, daysBetween, type Day } from "./dates";
import { CHANNELS, orderTotal, type Channel, type Order } from "./orders";

export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];

export type SalesFilter = { period: Period; channel: Channel | "all" };

export type SalesPoint = { day: Day; cents: number; previousDay: Day; previousCents: number };
export type ProductSales = { product: string; units: number; cents: number };
export type ChannelSales = { channel: Channel; cents: number; share: number };

export type PeriodTotals = { cents: number; orderCount: number; returnedCount: number };

export type SalesSummary = {
  current: PeriodTotals;
  previous: PeriodTotals;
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
  const current: PeriodTotals = { cents: 0, orderCount: 0, returnedCount: 0 };
  const previous: PeriodTotals = { cents: 0, orderCount: 0, returnedCount: 0 };

  for (const order of orders) {
    if (filter.channel !== "all" && order.channel !== filter.channel) continue;
    const age = daysBetween(order.placedOn, today);
    if (age < 0 || age >= period * 2) continue;
    const total = orderTotal(order);
    const totals = age < period ? current : previous;
    totals.cents += total;
    totals.orderCount += 1;
    if (order.fulfillment.status === "returned") totals.returnedCount += 1;

    if (age >= period) {
      points[period * 2 - 1 - age].previousCents += total;
      continue;
    }

    points[period - 1 - age].cents += total;
    byChannel.set(order.channel, (byChannel.get(order.channel) ?? 0) + total);
    for (const line of order.lines) {
      const sales = products.get(line.product) ?? { product: line.product, units: 0, cents: 0 };
      sales.units += line.quantity;
      sales.cents += line.quantity * line.unitCents;
      products.set(line.product, sales);
    }
  }

  return {
    current,
    previous,
    points,
    products: [...products.values()].sort((a, b) => b.cents - a.cents),
    channels: CHANNELS.filter((channel) => byChannel.has(channel)).map((channel) => {
      const channelCents = byChannel.get(channel) ?? 0;
      return { channel, cents: channelCents, share: channelCents / current.cents };
    }),
  };
}

export function averageOrder({ cents, orderCount }: PeriodTotals): number {
  return orderCount === 0 ? 0 : cents / orderCount;
}

/** The change as a ratio (0.12 is 12% more), or null when there is nothing to compare with. */
export function changeRatio(current: number, previous: number): number | null {
  return previous === 0 ? null : (current - previous) / previous;
}
