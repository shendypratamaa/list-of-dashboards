import { addDays, daysBetween, type Day } from "./dates";
import { CHANNELS, orderTotal, type Channel, type Order } from "./orders";

export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];

export type SalesFilter = { period: Period; channel: Channel | "all" };

export type ProductSales = { product: string; units: number; cents: number };
export type CitySales = { city: string; orderCount: number; cents: number };
export type ChannelSales = { channel: Channel; orderCount: number; cents: number; share: number };

export type PeriodTotals = { cents: number; orderCount: number; returnedCount: number };

/** One day next to the matching day of the period before. */
export type SalesPoint = { day: Day; previousDay: Day; current: PeriodTotals; previous: PeriodTotals };
export type SalesGroup = SalesPoint & { lastDay: Day; previousLastDay: Day };

export type SalesSummary = {
  current: PeriodTotals;
  previous: PeriodTotals;
  points: SalesPoint[];
  products: ProductSales[];
  cities: CitySales[];
  channels: ChannelSales[];
};

const noSales = (): PeriodTotals => ({ cents: 0, orderCount: 0, returnedCount: 0 });

function addTotals(target: PeriodTotals, added: PeriodTotals) {
  target.cents += added.cents;
  target.orderCount += added.orderCount;
  target.returnedCount += added.returnedCount;
}

/** Adds up neighboring days, so a long period needs fewer points. */
export function groupDays(points: SalesPoint[], size: number): SalesGroup[] {
  return Array.from({ length: Math.ceil(points.length / size) }, (_, index) => {
    const days = points.slice(index * size, (index + 1) * size);
    const last = days[days.length - 1];
    const group: SalesGroup = {
      day: days[0].day,
      lastDay: last.day,
      previousDay: days[0].previousDay,
      previousLastDay: last.previousDay,
      current: noSales(),
      previous: noSales(),
    };
    for (const day of days) {
      addTotals(group.current, day.current);
      addTotals(group.previous, day.previous);
    }
    return group;
  });
}

/** Highest sales first. */
export function rankProducts(orders: Order[]): ProductSales[] {
  const products = new Map<string, ProductSales>();
  for (const line of orders.flatMap((order) => order.lines)) {
    const sales = products.get(line.product) ?? { product: line.product, units: 0, cents: 0 };
    sales.units += line.quantity;
    sales.cents += line.quantity * line.unitCents;
    products.set(line.product, sales);
  }
  return [...products.values()].sort((a, b) => b.cents - a.cents);
}

/** Highest sales first. */
export function rankCities(orders: Order[]): CitySales[] {
  const cities = new Map<string, CitySales>();
  for (const order of orders) {
    const sales = cities.get(order.city) ?? { city: order.city, orderCount: 0, cents: 0 };
    sales.orderCount += 1;
    sales.cents += orderTotal(order);
    cities.set(order.city, sales);
  }
  return [...cities.values()].sort((a, b) => b.cents - a.cents);
}

/** Counts every order placed in the period, including orders returned later. */
export function summarizeSales(orders: Order[], filter: SalesFilter, today: Day): SalesSummary {
  const { period } = filter;
  const points: SalesPoint[] = Array.from({ length: period }, (_, index) => {
    const day = addDays(today, index - period + 1);
    return { day, previousDay: addDays(day, -period), current: noSales(), previous: noSales() };
  });
  const currentOrders: Order[] = [];
  const current = noSales();
  const previous = noSales();

  for (const order of orders) {
    if (filter.channel !== "all" && order.channel !== filter.channel) continue;
    const age = daysBetween(order.placedOn, today);
    if (age < 0 || age >= period * 2) continue;
    const total = orderTotal(order);
    const orderTotals = {
      cents: total,
      orderCount: 1,
      returnedCount: order.fulfillment.status === "returned" ? 1 : 0,
    };

    if (age >= period) {
      addTotals(previous, orderTotals);
      addTotals(points[period * 2 - 1 - age].previous, orderTotals);
      continue;
    }

    addTotals(current, orderTotals);
    addTotals(points[period - 1 - age].current, orderTotals);
    currentOrders.push(order);
  }

  return {
    current,
    previous,
    points,
    products: rankProducts(currentOrders),
    cities: rankCities(currentOrders),
    channels: CHANNELS.flatMap((channel) => {
      const channelOrders = currentOrders.filter((order) => order.channel === channel);
      if (channelOrders.length === 0) return [];
      const cents = channelOrders.reduce((sum, order) => sum + orderTotal(order), 0);
      return [{ channel, orderCount: channelOrders.length, cents, share: cents / current.cents }];
    }),
  };
}

/** The change as a ratio (0.12 is 12% more), or null when there is nothing to compare with. */
export function changeRatio(current: number, previous: number): number | null {
  return previous === 0 ? null : (current - previous) / previous;
}
