import type { AndonCall, CallReason, Line, Shift } from "./andon";
import { createRandom } from "./random";

export const RESPONDERS = ["Agus Halim", "Rina Lubis", "Fajar Nugroho", "Intan Kusuma"];

const LINES: Line[] = [
  {
    id: "trade-in",
    name: "Trade-in check",
    product: "Used iPhone and iPad",
    stations: ["Unboxing", "Data wipe", "Grading", "Labels"],
    hourlyTarget: 60,
    hourlyOutput: [58, 61, 60, 62],
  },
  {
    id: "iphone-a",
    name: "iPhone repair A",
    product: "iPhone 17",
    stations: ["Opening", "Screen", "Battery", "Testing"],
    hourlyTarget: 42,
    hourlyOutput: [40, 43, 41, 42],
  },
  {
    id: "iphone-b",
    name: "iPhone repair B",
    product: "iPhone 17 Pro",
    stations: ["Opening", "Screen", "Battery", "Testing"],
    hourlyTarget: 42,
    hourlyOutput: [41, 36, 39, 28],
  },
  {
    id: "mac",
    name: "Mac repair",
    product: "MacBook Air",
    stations: ["Opening", "Battery", "Keyboard", "Testing"],
    hourlyTarget: 38,
    hourlyOutput: [37, 38, 34, 39],
  },
  {
    id: "kits",
    name: "Accessory kits",
    product: "Chargers and cables",
    stations: ["Picking", "Bagging", "Sealing", "Check"],
    hourlyTarget: 36,
    hourlyOutput: [35, 36, 31, 33],
  },
  {
    id: "packing",
    name: "Packing",
    product: "Mixed orders",
    stations: ["Folding", "Labels", "Boxing", "Pallets"],
    hourlyTarget: 70,
    hourlyOutput: [71, 68, 72, 70],
  },
];

const MINUTE = 60;
/** 10:24 on a shift that starts at 06:00. */
const LOADED_AT = 264 * MINUTE;

const OPEN_CALLS: AndonCall[] = [
  {
    id: "A118",
    lineId: "iphone-b",
    station: "Screen",
    reason: "Machine",
    stopsLine: true,
    openedAt: LOADED_AT - 250,
    progress: { status: "waiting" },
  },
  {
    id: "A117",
    lineId: "kits",
    station: "Picking",
    reason: "Material",
    stopsLine: false,
    openedAt: LOADED_AT - 560,
    progress: { status: "fixing", responder: "Rina Lubis", answeredAt: LOADED_AT - 430 },
  },
];

/** Calls that the "Simulate a call" button raises, in turn. */
export const NEXT_CALLS: Pick<AndonCall, "lineId" | "station" | "reason" | "stopsLine">[] = [
  { lineId: "mac", station: "Testing", reason: "Quality", stopsLine: false },
  { lineId: "trade-in", station: "Grading", reason: "Machine", stopsLine: true },
  { lineId: "packing", station: "Labels", reason: "Material", stopsLine: false },
  { lineId: "iphone-a", station: "Battery", reason: "Help", stopsLine: false },
];

const HISTORY_COUNT = 17;
const FIRST_ID = 101;

export function createSampleShift(): Shift {
  const random = createRandom(118);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
  const reasons: CallReason[] = ["Machine", "Machine", "Material", "Material", "Material", "Quality", "Quality", "Help"];

  const history = Array.from({ length: HISTORY_COUNT - 1 }, (_, index): AndonCall => {
    const line = pick(LINES);
    const openedAt = Math.round((8 + index * 14.5 + random() * 8) * MINUTE);
    const answeredAt = openedAt + Math.round(45 + random() * 200);
    return {
      id: `A${FIRST_ID + index}`,
      lineId: line.id,
      station: pick(line.stations),
      reason: pick(reasons),
      stopsLine: random() < 0.4,
      openedAt,
      progress: {
        status: "resolved",
        responder: pick(RESPONDERS),
        answeredAt,
        resolvedAt: answeredAt + Math.round((1.5 + random() * 6) * MINUTE),
      },
    };
  });

  return { lines: LINES, calls: [...OPEN_CALLS, ...history.reverse()], loadedAt: LOADED_AT };
}
