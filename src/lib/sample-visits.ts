import { DEVICES, type Visits } from "./analytics";
import { addDays } from "./dates";
import { createRandom } from "./random";
import { TODAY } from "./sample-orders";

const DAYS_OF_HISTORY = 180;

const SOURCES = { "Google search": 36, Instagram: 23, Direct: 16, TikTok: 13, WhatsApp: 8, YouTube: 4 };
const CITIES = { Jakarta: 31, Surabaya: 17, Bandung: 16, Yogyakarta: 11, Medan: 9, Denpasar: 9, Makassar: 7 };
const PAGES = {
  "/": 27,
  "/iphone/iphone-17": 21,
  "/mac/macbook-air": 16,
  "/guides/trade-in": 12,
  "/airpods/airpods-pro": 10,
  "/promo": 8,
  "/shipping": 6,
};

/** Splits a whole number by weight. The parts always add up to the total. */
function split(total: number, weights: Record<string, number>, random: () => number): Record<string, number> {
  const varied = Object.entries(weights).map(([name, weight]) => ({ name, weight: weight * (0.75 + random() * 0.5) }));
  let weightLeft = varied.reduce((sum, { weight }) => sum + weight, 0);
  let left = total;
  return Object.fromEntries(
    varied.map(({ name, weight }) => {
      const part = Math.round((left * weight) / weightLeft);
      weightLeft -= weight;
      left -= part;
      return [name, part];
    }),
  );
}

export function createSampleVisits(): Visits[] {
  const random = createRandom(712);
  return Array.from({ length: DAYS_OF_HISTORY }, (_, index) => addDays(TODAY, index - DAYS_OF_HISTORY + 1)).flatMap(
    (day, index) =>
      DEVICES.map((device) => {
        const isMobile = device === "Mobile";
        const isWeekend = [0, 6].includes(new Date(day).getUTCDay());
        const growth = 1 + (index / DAYS_OF_HISTORY) * 0.6;
        const weekly = isWeekend === isMobile ? 1.15 : 0.85;
        const visitors = Math.round((isMobile ? 310 : 235) * growth * weekly * (0.82 + random() * 0.36));

        const viewed = Math.round(visitors * (0.52 + random() * 0.08));
        const added = Math.round(viewed * (isMobile ? 0.19 : 0.27));
        const started = Math.round(added * (isMobile ? 0.48 : 0.6));
        const ordered = Math.round(started * (isMobile ? 0.52 : 0.68));
        const views = Math.round(visitors * (isMobile ? 2.4 : 3.6) * (0.92 + random() * 0.16));

        return {
          day,
          device,
          visitors,
          views,
          bounces: Math.round(visitors * (isMobile ? 0.47 : 0.36) * (0.92 + random() * 0.16)),
          seconds: Math.round(visitors * (isMobile ? 96 : 171) * (0.9 + random() * 0.2)),
          visitorsBySource: split(visitors, SOURCES, random),
          visitorsByCity: split(visitors, CITIES, random),
          viewsByPage: split(views, PAGES, random),
          funnel: {
            Visited: visitors,
            "Viewed a product": viewed,
            "Added to cart": added,
            "Started checkout": started,
            Ordered: ordered,
          },
        };
      }),
  );
}
