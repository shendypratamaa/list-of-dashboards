import { describe, expect, it } from "vitest";
import type { Order } from "./orders";
import { filterOrders, isLate, orderTotal, shipOrder, totalsByStatus } from "./orders";
import { ordersToCsv } from "./orders-csv";
import { createSampleOrders, TODAY } from "./sample-orders";
import { METRIC_DEFINITIONS } from "./sales-metrics";
import { changeRatio, groupDays, summarizeSales } from "./sales";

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
      current: { cents: 2000, orderCount: 2, returnedCount: 1 },
      previous: { cents: 6000, orderCount: 2, returnedCount: 0 },
    });
    expect(summary.points[0]).toEqual({
      day: "2026-12-14",
      previousDay: "2026-12-07",
      current: { cents: 1000, orderCount: 1, returnedCount: 1 },
      previous: { cents: 1000, orderCount: 1, returnedCount: 0 },
    });
    expect(summary.points[6]).toEqual({
      day: "2026-12-20",
      previousDay: "2026-12-13",
      current: { cents: 1000, orderCount: 1, returnedCount: 0 },
      previous: { cents: 5000, orderCount: 1, returnedCount: 0 },
    });
  });

  it("groups days without losing sales, with a shorter last group", () => {
    const { points } = summarizeSales(orders, { period: 7, channel: "all" }, "2026-12-20");
    expect(groupDays(points, 5)).toEqual([
      {
        day: "2026-12-14",
        lastDay: "2026-12-18",
        previousDay: "2026-12-07",
        previousLastDay: "2026-12-11",
        current: { cents: 1000, orderCount: 1, returnedCount: 1 },
        previous: { cents: 1000, orderCount: 1, returnedCount: 0 },
      },
      {
        day: "2026-12-19",
        lastDay: "2026-12-20",
        previousDay: "2026-12-12",
        previousLastDay: "2026-12-13",
        current: { cents: 1000, orderCount: 1, returnedCount: 0 },
        previous: { cents: 5000, orderCount: 1, returnedCount: 0 },
      },
    ]);
  });

  it("applies the channel to every number", () => {
    const summary = summarizeSales(orders, { period: 7, channel: "Marketplace" }, "2026-12-20");
    expect(summary).toMatchObject({ current: { cents: 1000, orderCount: 1 }, previous: { cents: 0 } });
    expect(summary.channels).toEqual([{ channel: "Marketplace", orderCount: 1, cents: 1000, share: 1 }]);
  });

  it("returns zeros when nothing was sold", () => {
    expect(summarizeSales([], { period: 7, channel: "all" }, "2026-12-20")).toMatchObject({
      current: { cents: 0 },
      channels: [],
    });
  });

  it.each([7, 30, 90] as const)("gives totals that agree for the last %i days of sample data", (period) => {
    const summary = summarizeSales(createSampleOrders(), { period, channel: "all" }, TODAY);
    const sum = (rows: { cents: number }[]) => rows.reduce((total, row) => total + row.cents, 0);
    expect(summary.current.cents).toBeGreaterThan(0);
    expect(summary.previous.cents).toBeGreaterThan(0);
    expect(sum(summary.points.map((point) => point.current))).toBe(summary.current.cents);
    expect(sum(summary.products)).toBe(summary.current.cents);
    expect(sum(summary.cities)).toBe(summary.current.cents);
    expect(sum(summary.channels)).toBe(summary.current.cents);
  });
});

describe("changeRatio", () => {
  it.each([
    [112, 100, 0.12],
    [80, 100, -0.2],
    [100, 0, null],
  ])("%i against %i", (current, previous, ratio) => {
    expect(changeRatio(current, previous)).toBe(ratio);
  });
});

describe("average order", () => {
  it("has no value without orders", () => {
    expect(METRIC_DEFINITIONS.average.read({ cents: 0, orderCount: 0, returnedCount: 0 })).toBeNull();
    expect(METRIC_DEFINITIONS.average.read({ cents: 900, orderCount: 3, returnedCount: 0 })).toBe(300);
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
    expect(filterOrders(orders, { status: "to-ship", channel: "all", search: " lyon " }).map(({ id }) => id)).toEqual([
      "P1",
    ]);
  });

  it("filters by channel", () => {
    const orders = [order({ id: "P1" }), order({ id: "P2", channel: "Marketplace" })];
    const found = filterOrders(orders, { status: "all", channel: "Marketplace", search: "" });
    expect(found.map(({ id }) => id)).toEqual(["P2"]);
  });

  it("totals every status, including empty ones", () => {
    const orders = [order({}), order({}), order({ fulfillment: { status: "shipped", shipment } })];
    expect(totalsByStatus(orders)).toEqual({
      "to-ship": { count: 2, cents: 2000 },
      shipped: { count: 1, cents: 1000 },
      delivered: { count: 0, cents: 0 },
      returned: { count: 0, cents: 0 },
      all: { count: 3, cents: 3000 },
    });
  });

  it("calls an order late from the third day, and only while it waits", () => {
    const orders = [
      order({ placedOn: "2026-12-18" }),
      order({ placedOn: "2026-12-17" }),
      order({ placedOn: "2026-12-10", fulfillment: { status: "shipped", shipment } }),
    ];
    expect(orders.map((candidate) => isLate(candidate, "2026-12-20"))).toEqual([false, true, false]);
  });

  it("exports quoted CSV", () => {
    const csv = ordersToCsv([
      order({ customer: 'Maya "M" Marsh', lines: [{ product: "Pannier, 22 L", quantity: 2, unitCents: 950 }] }),
    ]);
    expect(csv.split("\r\n")[1]).toBe(
      '"P1","2026-12-20","Maya ""M"" Marsh","Lyon","Web shop","2 x Pannier, 22 L","To ship","","","19.00"',
    );
  });
});
