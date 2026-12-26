import type { Day } from "./dates";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const shortDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export const formatMoney = (cents: number) => dollars.format(cents / 100);
export const formatDay = (day: Day) => shortDay.format(new Date(day));
export const formatPercent = (ratio: number) => `${Math.round(ratio * 100)}%`;
export const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;
