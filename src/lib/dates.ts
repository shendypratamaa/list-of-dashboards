/** A calendar day written as YYYY-MM-DD. */
export type Day = string;

const DAY_MS = 86_400_000;

export function addDays(day: Day, amount: number): Day {
  return new Date(Date.parse(day) + amount * DAY_MS).toISOString().slice(0, 10);
}

export function daysBetween(from: Day, to: Day): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}
