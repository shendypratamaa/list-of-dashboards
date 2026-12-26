import { DEVICES, type AnalyticsFilter } from "./analytics";
import { CHANNELS, STATUS_LABELS, type OrderFilter, type OrderStatus } from "./orders";
import { PERIODS, type SalesFilter } from "./sales";

/** How a page's filter is read from the URL. Unknown or missing values fall back to the defaults. */
export type UrlFilter<T> = { defaults: T; parse: (params: URLSearchParams) => T };

const STATUSES = Object.keys(STATUS_LABELS) as OrderStatus[];

function pick<T extends string | number>(value: string | null, options: readonly T[], fallback: T): T {
  return options.find((option) => String(option) === value) ?? fallback;
}

const salesDefaults: SalesFilter = { period: 30, channel: "all" };

export const salesUrlFilter: UrlFilter<SalesFilter> = {
  defaults: salesDefaults,
  parse: (params) => ({
    period: pick(params.get("period"), PERIODS, salesDefaults.period),
    channel: pick(params.get("channel"), CHANNELS, salesDefaults.channel),
  }),
};

const analyticsDefaults: AnalyticsFilter = { period: 30, device: "all" };

export const analyticsUrlFilter: UrlFilter<AnalyticsFilter> = {
  defaults: analyticsDefaults,
  parse: (params) => ({
    period: pick(params.get("period"), PERIODS, analyticsDefaults.period),
    device: pick(params.get("device"), DEVICES, analyticsDefaults.device),
  }),
};

const orderDefaults: OrderFilter = { status: "to-ship", channel: "all", search: "" };

export const orderUrlFilter: UrlFilter<OrderFilter> = {
  defaults: orderDefaults,
  parse: (params) => ({
    status: pick<OrderFilter["status"]>(params.get("status"), [...STATUSES, "all"], orderDefaults.status),
    channel: pick(params.get("channel"), CHANNELS, orderDefaults.channel),
    search: params.get("search") ?? orderDefaults.search,
  }),
};

/** Links to the Orders page with a filter already set. */
export function ordersHref(filter: Partial<OrderFilter>): string {
  const query = toQuery({ ...orderDefaults, ...filter }, orderDefaults);
  return query ? `/orders/?${query}` : "/orders/";
}

/** Leaves out default values, so an unfiltered page keeps a clean address. */
export function toQuery<T extends Record<string, string | number>>(filter: T, defaults: T): string {
  const changed = Object.entries(filter).filter(([key, value]) => value !== defaults[key]);
  return new URLSearchParams(changed.map(([key, value]) => [key, String(value)])).toString();
}
