import { formatMoney } from "./format";
import type { PeriodTotals } from "./sales";

export const SALES_METRICS = ["sales", "orders", "average", "returned"] as const;
export type SalesMetric = (typeof SALES_METRICS)[number];

type MetricDefinition = {
  label: string;
  /** Null when the metric has no meaning, such as an average of no orders. */
  read: (totals: PeriodTotals) => number | null;
  format: (value: number) => string;
};

const formatCount = (value: number) => value.toLocaleString("en-US");

export const METRIC_DEFINITIONS: Record<SalesMetric, MetricDefinition> = {
  sales: { label: "Sales", read: ({ cents }) => cents, format: formatMoney },
  orders: { label: "Orders", read: ({ orderCount }) => orderCount, format: formatCount },
  average: {
    label: "Average order",
    read: ({ cents, orderCount }) => (orderCount === 0 ? null : cents / orderCount),
    format: formatMoney,
  },
  returned: { label: "Returned", read: ({ returnedCount }) => returnedCount, format: formatCount },
};
