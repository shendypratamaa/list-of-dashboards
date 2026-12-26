import { addDays, daysBetween, type Day } from "./dates";
import type { Period } from "./sales";

export const DEVICES = ["Desktop", "Mobile"] as const;
export type Device = (typeof DEVICES)[number];

export const FUNNEL_STEPS = ["Visited", "Viewed a product", "Added to cart", "Started checkout", "Ordered"] as const;
export type FunnelStep = (typeof FUNNEL_STEPS)[number];

/** Everything one device did on one day. Each breakdown adds up to its total. */
export type Visits = {
  day: Day;
  device: Device;
  visitors: number;
  views: number;
  bounces: number;
  seconds: number;
  visitorsBySource: Record<string, number>;
  visitorsByCity: Record<string, number>;
  viewsByPage: Record<string, number>;
  funnel: Record<FunnelStep, number>;
};

export type AnalyticsFilter = { period: Period; device: Device | "all" };

export type VisitTotals = { visitors: number; views: number; bounces: number; seconds: number };
export type Ranked = { name: string; count: number };
export type VisitPoint = { day: Day; totals: VisitTotals; byDevice: Record<Device, VisitTotals> };
export type WeekdayVisits = { weekday: string; average: number };

export type AnalyticsSummary = {
  current: VisitTotals;
  previous: VisitTotals;
  points: VisitPoint[];
  /** Average visitors per weekday, Monday first. */
  weekdays: WeekdayVisits[];
  devices: { name: Device; count: number }[];
  sources: Ranked[];
  cities: Ranked[];
  pages: Ranked[];
  funnel: { step: FunnelStep; count: number }[];
};

export function summarizeVisits(visits: Visits[], filter: AnalyticsFilter, today: Day): AnalyticsSummary {
  const { period, device } = filter;
  const matching = visits.filter((visit) => device === "all" || visit.device === device);
  const age = (visit: Visits) => daysBetween(visit.day, today);
  const current = matching.filter((visit) => age(visit) >= 0 && age(visit) < period);
  const previous = matching.filter((visit) => age(visit) >= period && age(visit) < period * 2);

  const points: VisitPoint[] = Array.from({ length: period }, (_, index) => {
    const day = addDays(today, index - period + 1);
    const ofDay = current.filter((visit) => visit.day === day);
    const ofDevice = (name: Device) => addUp(ofDay.filter((visit) => visit.device === name));
    return { day, totals: addUp(ofDay), byDevice: { Desktop: ofDevice("Desktop"), Mobile: ofDevice("Mobile") } };
  });

  return {
    current: addUp(current),
    previous: addUp(previous),
    points,
    weekdays: averageByWeekday(points),
    devices: DEVICES.filter((name) => device === "all" || device === name).map((name) => ({
      name,
      count: addUp(current.filter((visit) => visit.device === name)).visitors,
    })),
    sources: rank(current.map((visit) => visit.visitorsBySource)),
    cities: rank(current.map((visit) => visit.visitorsByCity)),
    pages: rank(current.map((visit) => visit.viewsByPage)),
    funnel: FUNNEL_STEPS.map((step) => ({
      step,
      count: current.reduce((sum, visit) => sum + visit.funnel[step], 0),
    })),
  };
}

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function averageByWeekday(points: VisitPoint[]): WeekdayVisits[] {
  return WEEKDAYS.map((weekday, index) => {
    // getUTCDay counts from Sunday.
    const days = points.filter(({ day }) => new Date(day).getUTCDay() === (index + 1) % 7);
    return { weekday, average: days.reduce((sum, { totals }) => sum + totals.visitors, 0) / days.length };
  });
}

function addUp(visits: Visits[]): VisitTotals {
  const totals: VisitTotals = { visitors: 0, views: 0, bounces: 0, seconds: 0 };
  for (const visit of visits) {
    totals.visitors += visit.visitors;
    totals.views += visit.views;
    totals.bounces += visit.bounces;
    totals.seconds += visit.seconds;
  }
  return totals;
}

function rank(breakdowns: Record<string, number>[]): Ranked[] {
  const counts = new Map<string, number>();
  for (const [name, count] of breakdowns.flatMap((breakdown) => Object.entries(breakdown))) {
    counts.set(name, (counts.get(name) ?? 0) + count);
  }
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}
