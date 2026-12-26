import { addDays, type Day } from "./dates";
import { CARRIERS, type Channel, type Fulfillment, type Order, type OrderLine } from "./orders";

/** The sample shop's "today". Fixed, so the numbers are the same on every visit. */
export const TODAY: Day = "2026-12-20";

const DAYS_OF_HISTORY = 180;

const PRODUCTS = [
  { name: "Roll-top pannier, 22 L", unitCents: 9800, weight: 24 },
  { name: "Handlebar bag, 9 L", unitCents: 7200, weight: 20 },
  { name: "Frame bag, half", unitCents: 6400, weight: 16 },
  { name: "Saddle pack, 14 L", unitCents: 11500, weight: 13 },
  { name: "Top tube pouch", unitCents: 3400, weight: 15 },
  { name: "Fork cage bag, pair", unitCents: 8600, weight: 8 },
  { name: "Rain cover, orange", unitCents: 2200, weight: 12 },
  { name: "Rack trunk, 12 L", unitCents: 12900, weight: 6 },
];

const FIRST_NAMES = [
  "Maya",
  "Jonas",
  "Priya",
  "Tom",
  "Ines",
  "Kofi",
  "Hana",
  "Luca",
  "Freya",
  "Diego",
  "Amara",
  "Nils",
  "Sofia",
  "Owen",
  "Mei",
  "Ravi",
];
const LAST_NAMES = [
  "Lindqvist",
  "Okafor",
  "Marsh",
  "Ferreira",
  "Novak",
  "Tanaka",
  "Byrne",
  "Castillo",
  "Weber",
  "Iyer",
  "Dubois",
  "Hale",
];
const BIKE_SHOPS = ["Northside Cycles", "Gravel & Co.", "The Spoke Room", "Harbour Bikes", "Ridgeline Cycles"];
const CITIES = [
  "Portland",
  "Berlin",
  "Bristol",
  "Utrecht",
  "Denver",
  "Lyon",
  "Toronto",
  "Copenhagen",
  "Melbourne",
  "Dublin",
];

/** Small seeded generator (mulberry32), so the sample data never changes. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSampleOrders(): Order[] {
  const random = createRandom(2212);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
  const totalWeight = PRODUCTS.reduce((sum, product) => sum + product.weight, 0);

  function pickProduct() {
    let ticket = random() * totalWeight;
    return PRODUCTS.find((product) => (ticket -= product.weight) < 0) ?? PRODUCTS[0];
  }

  function createLines(channel: Channel): OrderLine[] {
    const chosen = new Set(Array.from({ length: random() < 0.35 ? 2 : 1 }, pickProduct));
    return [...chosen].map(({ name, unitCents }) => ({
      product: name,
      unitCents,
      quantity: channel === "Bike shops" ? 2 + Math.floor(random() * 4) : random() < 0.12 ? 2 : 1,
    }));
  }

  function createFulfillment(age: number): Fulfillment {
    const shipment = {
      carrier: pick(CARRIERS),
      trackingNumber: String(Math.floor(1e9 + random() * 9e9)),
    };
    const roll = random();
    if (age <= 1 || (age <= 4 && roll < 0.25)) return { status: "to-ship" };
    if (age <= 8) return { status: "shipped", shipment };
    return { status: roll < 0.05 ? "returned" : "delivered", shipment };
  }

  const orders: Order[] = [];
  for (let age = DAYS_OF_HISTORY - 1; age >= 0; age--) {
    const placedOn = addDays(TODAY, -age);
    const isWeekend = [0, 6].includes(new Date(placedOn).getUTCDay());
    const growth = 7 + ((DAYS_OF_HISTORY - age) / DAYS_OF_HISTORY) * 5;
    const count = Math.round(growth * (isWeekend ? 1.35 : 0.9) * (0.7 + random() * 0.6));

    for (let i = 0; i < count; i++) {
      const roll = random();
      const channel: Channel = roll < 0.62 ? "Web shop" : roll < 0.92 ? "Marketplace" : "Bike shops";
      orders.push({
        id: `P${4001 + orders.length}`,
        placedOn,
        customer: channel === "Bike shops" ? pick(BIKE_SHOPS) : `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
        city: pick(CITIES),
        channel,
        lines: createLines(channel),
        fulfillment: createFulfillment(age),
      });
    }
  }
  return orders;
}
