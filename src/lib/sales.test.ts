import { describe, expect, it } from "vitest";
import type { Order } from "./orders";
import { filterOrders, orderTotal, shipOrder } from "./orders";
import { createSampleOrders, TODAY } from "./sample-orders";
import { describeChange, summarizeSales } from "./sales";

const shipment = { carrier: "DHL", trackingNumber: "1234567890" } as const;

function order(overrides: Partial<Order>): Order {
  return {
    id: "P1",
    placedOn: "2026-12-20",
    customer: "Maya Marsh",
    city: "Lyon",
    channel: "Web shop",
    lines: [{ product: "Frame bag", quantity: 1, unitCents: 1000 }],
    fulfillment: { status: "to-ship" },
    ...overrides,
  };
}

describe("summarizeSales", () => {
  const orders = [
    order({ id: "today" }),
    order({
      id: "first day",
      placedOn: "2026-12-14",
      channel: "Marketplace",
      fulfillment: { status: "returned", shipment },
    }),
    order({
      id: "last previous day",
      placedOn: "2026-12-13",
      lines: [{ product: "Frame bag", quantity: 5, unitCents: 1000 }],
    }),
    order({ id: "first previous day", placedOn: "2026-12-07" }),
    order({ id: "too old", placedOn: "2026-12-06" }),
  ];

  it("splits orders into this period and the one before at the exact day", () => {
    const summary = summarizeSales(orders, { period: 7, channel: "all" }, "2026-12-20");
    expect(summary).toMatchObject({
      cents: 2000,
      previousCents: 6000,
      orderCount: 2,
      averageCents: 1000,
      returnedCount: 1,
    });
    expect(summary.points[0]).toEqual({
      day: "2026-12-14",
      cents: 1000,
      previousDay: "2026-12-07",
      previousCents: 1000,
    });
    expect(summary.points[6]).toEqual({
      day: "2026-12-20",
      cents: 1000,
      previousDay: "2026-12-13",
      previousCents: 5000,
    });
  });

  it("applies the channel to every number", () => {
    const summary = summarizeSales(orders, { period: 7, channel: "Marketplace" }, "2026-12-20");
    expect(summary).toMatchObject({ cents: 1000, previousCents: 0, orderCount: 1 });
    expect(summary.channels).toEqual([{ channel: "Marketplace", cents: 1000, share: 1 }]);
  });

  it("returns zeros when nothing was sold", () => {
    expect(summarizeSales([], { period: 7, channel: "all" }, "2026-12-20")).toMatchObject({
      cents: 0,
      averageCents: 0,
      channels: [],
    });
  });

  it.each([7, 30, 90] as const)("gives totals that agree for the last %i days of sample data", (period) => {
    const summary = summarizeSales(createSampleOrders(), { period, channel: "all" }, TODAY);
    const sum = (rows: { cents: number }[]) => rows.reduce((total, row) => total + row.cents, 0);
    expect(summary.cents).toBeGreaterThan(0);
    expect(summary.previousCents).toBeGreaterThan(0);
    expect(sum(summary.points)).toBe(summary.cents);
    expect(sum(summary.products)).toBe(summary.cents);
    expect(sum(summary.channels)).toBe(summary.cents);
  });
});

describe("describeChange", () => {
  it.each([
    [112, 100, "12% more than"],
    [80, 100, "20% less than"],
    [100, 100, "about the same as"],
    [100, 0, "with nothing to compare in"],
  ])("%i against %i", (current, previous, text) => {
    expect(describeChange(current, previous)).toBe(text);
  });
});

describe("orders", () => {
  it("adds up lines", () => {
    expect(
      orderTotal(
        order({
          lines: [
            { product: "A", quantity: 2, unitCents: 500 },
            { product: "B", quantity: 1, unitCents: 250 },
          ],
        }),
      ),
    ).toBe(1250);
  });

  it("ships only orders that are waiting", () => {
    const returned = order({ id: "P2", fulfillment: { status: "returned", shipment } });
    const next = { carrier: "UPS", trackingNumber: "99999999" } as const;
    expect(shipOrder([order({})], "P1", next)[0].fulfillment).toEqual({ status: "shipped", shipment: next });
    expect(shipOrder([returned], "P2", next)[0]).toBe(returned);
  });

  it("combines status and search", () => {
    const orders = [
      order({ id: "P1" }),
      order({ id: "P2", city: "Berlin" }),
      order({ id: "P3", fulfillment: { status: "shipped", shipment } }),
    ];
    expect(filterOrders(orders, { status: "to-ship", search: " lyon " }).map(({ id }) => id)).toEqual(["P1"]);
  });
});
