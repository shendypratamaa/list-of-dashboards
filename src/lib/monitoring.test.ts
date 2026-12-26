import { describe, expect, it } from "vitest";
import { FUNNEL_STEPS, summarizeVisits } from "./analytics";
import {
  answerCall,
  averageResponseSeconds,
  downtimeSeconds,
  lineStatus,
  openSeconds,
  resolveCall,
  type AndonCall,
} from "./andon";
import { TODAY } from "./sample-orders";
import { createSampleShift } from "./sample-shift";
import { createSampleVisits } from "./sample-visits";

function call(overrides: Partial<AndonCall>): AndonCall {
  return {
    id: "A1",
    lineId: "trade-in",
    station: "Unboxing",
    reason: "Machine",
    stopsLine: true,
    openedAt: 100,
    progress: { status: "waiting" },
    ...overrides,
  };
}

describe("andon calls", () => {
  it("stops the line until the call is resolved", () => {
    const waiting = [call({})];
    const fixing = answerCall(waiting, "A1", "Rina", 130);
    const resolved = resolveCall(fixing, "A1", 400);
    expect([waiting, fixing, resolved].map((calls) => lineStatus(calls, "trade-in"))).toEqual([
      "stopped",
      "stopped",
      "running",
    ]);
    expect(averageResponseSeconds(resolved)).toBe(30);
    expect(openSeconds(resolved[0], 9000)).toBe(300);
  });

  it("keeps the line running when an operator only asks for help", () => {
    const calls = [call({ stopsLine: false })];
    expect(lineStatus(calls, "trade-in")).toBe("needs-help");
    expect(downtimeSeconds(calls, 500)).toBe(0);
  });

  it("cannot resolve a call that nobody answered", () => {
    expect(resolveCall([call({})], "A1", 200)[0].progress.status).toBe("waiting");
  });

  it("has sample calls that were all resolved before the shift loaded", () => {
    const { calls, loadedAt } = createSampleShift();
    for (const { progress } of calls) {
      if (progress.status === "resolved") expect(progress.resolvedAt).toBeLessThanOrEqual(loadedAt);
    }
    expect(new Set(calls.map(({ id }) => id)).size).toBe(calls.length);
  });
});

describe("summarizeVisits", () => {
  it.each([7, 30, 90] as const)("gives breakdowns that agree with the totals for %i days", (period) => {
    const summary = summarizeVisits(createSampleVisits(), { period, device: "all" }, TODAY);
    const sum = (rows: { count: number }[]) => rows.reduce((total, row) => total + row.count, 0);
    const { visitors, views } = summary.current;
    expect(visitors).toBeGreaterThan(0);
    expect(summary.previous.visitors).toBeGreaterThan(0);
    expect(summary.points.reduce((total, point) => total + point.totals.visitors, 0)).toBe(visitors);
    expect(sum(summary.devices)).toBe(visitors);
    expect(sum(summary.sources)).toBe(visitors);
    expect(sum(summary.cities)).toBe(visitors);
    expect(sum(summary.pages)).toBe(views);
  });

  it("averages each weekday over the days it occurs", () => {
    const { points, weekdays } = summarizeVisits(createSampleVisits(), { period: 7, device: "all" }, TODAY);
    expect(weekdays.map(({ weekday }) => weekday)[0]).toBe("Monday");
    // 2026-12-20 is a Sunday, the last of the seven days.
    expect(weekdays.map(({ average }) => average)).toEqual(points.map(({ totals }) => totals.visitors));
  });

  it("loses visitors at every step of the path to an order", () => {
    const { funnel } = summarizeVisits(createSampleVisits(), { period: 30, device: "Mobile" }, TODAY);
    expect(funnel.map(({ step }) => step)).toEqual([...FUNNEL_STEPS]);
    const counts = funnel.map(({ count }) => count);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });
});
