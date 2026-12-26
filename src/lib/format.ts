import type { Day } from "./dates";

const shortDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** Whole rupiah, such as Rp 185,000. */
export const formatMoney = (rupiah: number) => `Rp ${Math.round(rupiah).toLocaleString("en-US")}`;
/** Millions and billions are shortened, such as Rp 64.4M and Rp 7.25B. */
export function formatMoneyShort(rupiah: number): string {
  // From this amount, one decimal would round up to 1000.0M.
  if (rupiah >= 999_950_000) return `Rp ${(rupiah / 1_000_000_000).toFixed(2)}B`;
  if (rupiah >= 1_000_000) return `Rp ${(rupiah / 1_000_000).toFixed(1)}M`;
  return formatMoney(rupiah);
}
export const formatDay = (day: Day) => shortDay.format(new Date(day));
export const formatCount = (value: number) => value.toLocaleString("en-US");
export const formatPercent = (ratio: number) => `${Math.round(ratio * 100)}%`;
export const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

const twoDigits = (value: number) => String(value).padStart(2, "0");

/** Minutes and seconds, such as 4:07. */
export const formatDuration = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${twoDigits(Math.floor(seconds) % 60)}`;

/** Hours and minutes on a 24-hour clock, such as 06:30. */
export const formatClock = (secondsOfDay: number) =>
  `${twoDigits(Math.floor(secondsOfDay / 3600) % 24)}:${twoDigits(Math.floor(secondsOfDay / 60) % 60)}`;

export function describeChange(now: number, before: number, format: (value: number) => string): string {
  if (format(now) === format(before)) return `Same as before, ${format(before)}`;
  return `${now > before ? "Up" : "Down"} from ${format(before)}`;
}
