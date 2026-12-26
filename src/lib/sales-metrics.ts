import { formatCount, formatMoney, formatMoneyShort } from "./format";
import type { PeriodTotals } from "./sales";

export const SALES_METRICS = ["sales", "orders", "average", "returned"] as const;
export type SalesMetric = (typeof SALES_METRICS)[number];

type MetricDefinition = {
  label: string;
  /** Null when the metric has no meaning, such as an average of no orders. */
  read: (totals: PeriodTotals) => number | null;
  format: (value: number) => string;
  /** For headline numbers and chart axes, where space is tight. */
  formatShort: (value: number) => string;
};

export const METRIC_DEFINITIONS: Record<SalesMetric, MetricDefinition> = {
  sales: { label: "Sales", read: ({ amount }) => amount, format: formatMoney, formatShort: formatMoneyShort },
  orders: { label: "Orders", read: ({ orderCount }) => orderCount, format: formatCount, formatShort: formatCount },
  average: {
    label: "Average order",
    read: ({ amount, orderCount }) => (orderCount === 0 ? null : amount / orderCount),
    format: formatMoney, formatShort: formatMoneyShort,
  },
  returned: { label: "Returned", read: ({ returnedCount }) => returnedCount, format: formatCount, formatShort: formatCount },
};
