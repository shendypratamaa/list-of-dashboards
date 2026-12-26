import { describe, expect, it } from "vitest";
import type { Order } from "./orders";
import { filterOrders, isLate, orderTotal, shipOrder, totalsByStatus } from "./orders";
import { ordersToCsv } from "./orders-csv";
import { createSampleOrders, TODAY } from "./sample-orders";
import { formatMoneyShort } from "./format";
import { METRIC_DEFINITIONS } from "./sales-metrics";
import { changeRatio, groupDays, summarizeSales } from "./sales";

const shipment = { carrier: "JNE", trackingNumber: "1234567890" } as const;

function order(overrides: Partial<Order>): Order {
  return {
    id: "P1",
    placedOn: "2026-12-20",
    customer: "Sari Lubis",
    city: "Bandung",
    channel: "Web shop",
    lines: [{ product: "iPhone 17", quantity: 1, unitPrice: 1000 }],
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
      lines: [{ product: "iPhone 17", quantity: 5, unitPrice: 1000 }],
    }),
    order({ id: "first previous day", placedOn: "2026-12-07" }),
    order({ id: "too old", placedOn: "2026-12-06" }),
  ];

  it("splits orders into this period and the one before at the exact day", () => {
    const summary = summarizeSales(orders, { period: 7, channel: "all" }, "2026-12-20");
    expect(summary).toMatchObject({
      current: { amount: 2000, orderCount: 2, returnedCount: 1 },
      previous: { amount: 6000, orderCount: 2, returnedCount: 0 },
    });
    expect(summary.points[0]).toEqual({
      day: "2026-12-14",
      previousDay: "2026-12-07",
      current: { amount: 1000, orderCount: 1, returnedCount: 1 },
      previous: { amount: 1000, orderCount: 1, returnedCount: 0 },
    });
    expect(summary.points[6]).toEqual({
      day: "2026-12-20",
      previousDay: "2026-12-13",
      current: { amount: 1000, orderCount: 1, returnedCount: 0 },
      previous: { amount: 5000, orderCount: 1, returnedCount: 0 },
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
        current: { amount: 1000, orderCount: 1, returnedCount: 1 },
        previous: { amount: 1000, orderCount: 1, returnedCount: 0 },
      },
      {
        day: "2026-12-19",
        lastDay: "2026-12-20",
        previousDay: "2026-12-12",
        previousLastDay: "2026-12-13",
        current: { amount: 1000, orderCount: 1, returnedCount: 0 },
        previous: { amount: 5000, orderCount: 1, returnedCount: 0 },
      },
    ]);
  });

  it("lists the orders of the period newest first, also within a day", () => {
    const later = [...orders, order({ id: "later today" })];
    const summary = summarizeSales(later, { period: 7, channel: "all" }, "2026-12-20");
    expect(summary.orders.map(({ id }) => id)).toEqual(["later today", "today", "first day"]);
  });

  it("applies the channel to every number", () => {
    const summary = summarizeSales(orders, { period: 7, channel: "Marketplace" }, "2026-12-20");
    expect(summary).toMatchObject({ current: { amount: 1000, orderCount: 1 }, previous: { amount: 0 } });
    expect(summary.channels).toEqual([{ channel: "Marketplace", orderCount: 1, amount: 1000, share: 1 }]);
  });

  it("returns zeros when nothing was sold", () => {
    expect(summarizeSales([], { period: 7, channel: "all" }, "2026-12-20")).toMatchObject({
      current: { amount: 0 },
      channels: [],
    });
  });

  it.each([7, 30, 90] as const)("gives totals that agree for the last %i days of sample data", (period) => {
    const summary = summarizeSales(createSampleOrders(), { period, channel: "all" }, TODAY);
    const sum = (rows: { amount: number }[]) => rows.reduce((total, row) => total + row.amount, 0);
    expect(summary.current.amount).toBeGreaterThan(0);
    expect(summary.previous.amount).toBeGreaterThan(0);
    expect(sum(summary.points.map((point) => point.current))).toBe(summary.current.amount);
    expect(sum(summary.products)).toBe(summary.current.amount);
    expect(sum(summary.cities)).toBe(summary.current.amount);
    expect(sum(summary.channels)).toBe(summary.current.amount);
    expect(summary.orders).toHaveLength(summary.current.orderCount);
    expect(summary.orders[0].placedOn).toBe(TODAY);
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

describe("formatMoneyShort", () => {
  it.each([
    [449_000, "Rp 449,000"],
    [64_400_000, "Rp 64.4M"],
    [999_949_999, "Rp 999.9M"],
    [999_950_000, "Rp 1.00B"],
    [7_254_000_000, "Rp 7.25B"],
  ])("shortens %i to %s", (rupiah, text) => {
    expect(formatMoneyShort(rupiah)).toBe(text);
  });
});

describe("average order", () => {
  it("has no value without orders", () => {
    expect(METRIC_DEFINITIONS.average.read({ amount: 0, orderCount: 0, returnedCount: 0 })).toBeNull();
    expect(METRIC_DEFINITIONS.average.read({ amount: 900, orderCount: 3, returnedCount: 0 })).toBe(300);
  });
});

describe("orders", () => {
  it("adds up lines", () => {
    expect(
      orderTotal(
        order({
          lines: [
            { product: "A", quantity: 2, unitPrice: 500 },
            { product: "B", quantity: 1, unitPrice: 250 },
          ],
        }),
      ),
    ).toBe(1250);
  });

  it("ships only orders that are waiting", () => {
    const returned = order({ id: "P2", fulfillment: { status: "returned", shipment } });
    const next = { carrier: "SiCepat", trackingNumber: "99999999" } as const;
    expect(shipOrder([order({})], "P1", next)[0].fulfillment).toEqual({ status: "shipped", shipment: next });
    expect(shipOrder([returned], "P2", next)[0]).toBe(returned);
  });

  it("combines status and search", () => {
    const orders = [
      order({ id: "P1" }),
      order({ id: "P2", city: "Berlin" }),
      order({ id: "P3", fulfillment: { status: "shipped", shipment } }),
    ];
    expect(filterOrders(orders, { status: "to-ship", channel: "all", search: " bandung " }).map(({ id }) => id)).toEqual([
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
      "to-ship": { count: 2, amount: 2000 },
      shipped: { count: 1, amount: 1000 },
      delivered: { count: 0, amount: 0 },
      returned: { count: 0, amount: 0 },
      all: { count: 3, amount: 3000 },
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
      order({ customer: 'Sari "S" Lubis', lines: [{ product: "iPhone 17, 256 GB", quantity: 2, unitPrice: 950 }] }),
    ]);
    expect(csv.split("\r\n")[1]).toBe(
      '"P1","2026-12-20","Sari ""S"" Lubis","Bandung","Web shop","2 x iPhone 17, 256 GB","To ship","","","1900"',
    );
  });
});
