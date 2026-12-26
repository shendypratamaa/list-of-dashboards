import type { VisitTotals } from "./analytics";
import { formatCount, formatDuration, formatPercent } from "./format";

export const VISIT_METRICS = ["visitors", "views", "bounce", "duration"] as const;
export type VisitMetric = (typeof VISIT_METRICS)[number];

type MetricDefinition = {
  label: string;
  read: (totals: VisitTotals) => number;
  format: (value: number) => string;
  /** Counts of two devices can be stacked. Rates and averages cannot. */
  canStack: boolean;
};

export const VISIT_METRIC_DEFINITIONS: Record<VisitMetric, MetricDefinition> = {
  visitors: { label: "Visitors", read: ({ visitors }) => visitors, format: formatCount, canStack: true },
  views: { label: "Page views", read: ({ views }) => views, format: formatCount, canStack: true },
  bounce: { label: "Bounce rate", read: ({ bounces, visitors }) => bounces / visitors, format: formatPercent, canStack: false },
  duration: { label: "Average visit", read: ({ seconds, visitors }) => seconds / visitors, format: formatDuration, canStack: false },
};
