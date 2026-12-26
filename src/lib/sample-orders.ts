import { addDays, type Day } from "./dates";
import { createRandom } from "./random";
import { CARRIERS, type Channel, type Fulfillment, type Order, type OrderLine } from "./orders";

/** The sample shop's "today". Fixed, so the numbers are the same on every visit. */
export const TODAY: Day = "2026-12-20";

const DAYS_OF_HISTORY = 180;

/** Real product names with example prices in whole rupiah, not current retail prices. */
const PRODUCTS = [
  { name: "iPhone 17, 256 GB", unitPrice: 17_249_000, weight: 24 },
  { name: "AirPods Pro 3", unitPrice: 4_499_000, weight: 20 },
  { name: "iPhone 17 Pro, 256 GB", unitPrice: 23_749_000, weight: 16 },
  { name: "Apple Watch SE", unitPrice: 4_999_000, weight: 13 },
  { name: "USB-C charger, 20 W", unitPrice: 449_000, weight: 15 },
  { name: "MacBook Air, 13-inch", unitPrice: 18_999_000, weight: 8 },
  { name: "iPad Air, 11-inch", unitPrice: 11_499_000, weight: 12 },
  { name: "AirTag, pack of 4", unitPrice: 1_799_000, weight: 6 },
];

const FIRST_NAMES = [
  "Budi",
  "Sari",
  "Agus",
  "Dewi",
  "Rizky",
  "Putri",
  "Andi",
  "Ayu",
  "Dimas",
  "Rina",
  "Eko",
  "Wulan",
  "Fajar",
  "Intan",
  "Hendra",
  "Nadia",
];
const LAST_NAMES = [
  "Santoso",
  "Wijaya",
  "Pratiwi",
  "Hidayat",
  "Kusuma",
  "Saputra",
  "Lubis",
  "Siregar",
  "Nugroho",
  "Permata",
  "Gunawan",
  "Halim",
];
const BUSINESSES = ["Studio Teras", "Klinik Halaman", "Kantor Sudut", "Sekolah Loteng", "Hotel Hujan"];
const CITIES = [
  "Jakarta",
  "Bandung",
  "Surabaya",
  "Yogyakarta",
  "Semarang",
  "Medan",
  "Denpasar",
  "Makassar",
  "Malang",
  "Palembang",
];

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
    return [...chosen].map(({ name, unitPrice }) => ({
      product: name,
      unitPrice,
      quantity: channel === "Business" ? 4 + Math.floor(random() * 7) : random() < 0.12 ? 2 : 1,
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
      const channel: Channel = roll < 0.62 ? "Web shop" : roll < 0.92 ? "Marketplace" : "Business";
      orders.push({
        id: `P${4001 + orders.length}`,
        placedOn,
        customer: channel === "Business" ? pick(BUSINESSES) : `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
        city: pick(CITIES),
        channel,
        lines: createLines(channel),
        fulfillment: createFulfillment(age),
      });
    }
  }
  return orders;
}
