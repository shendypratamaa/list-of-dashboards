"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { formatDay, formatMoney } from "@/lib/format";
import type { SalesPoint } from "@/lib/sales";
import { useWidth } from "./use-width";

const HEIGHT = 280;
const MARGIN = { top: 16, right: 12, bottom: 28, left: 52 };
const TOOLTIP_WIDTH = 210;

function niceStep(max: number): number {
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  return ([1, 2, 2.5, 5, 10].find((factor) => factor * power >= rough) ?? 10) * power;
}

export function SalesChart({ points }: { points: SalesPoint[] }) {
  const [ref, width] = useWidth<HTMLDivElement>(1088);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const lastIndex = points.length - 1;
  const max = Math.max(100, ...points.flatMap((point) => [point.cents, point.previousCents]));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, index) => index * step);

  const plotWidth = Math.max(1, width - MARGIN.left - MARGIN.right);
  const baseline = HEIGHT - MARGIN.bottom;
  const x = (index: number) => MARGIN.left + (index / lastIndex) * plotWidth;
  const y = (cents: number) => baseline - (cents / top) * (baseline - MARGIN.top);
  const line = (key: "cents" | "previousCents") =>
    points.map((point, index) => `${index ? "L" : "M"}${x(index).toFixed(1)},${y(point[key]).toFixed(1)}`).join("");

  const labelCount = Math.min(lastIndex, Math.max(2, Math.floor(plotWidth / 130)));
  const labelIndexes = Array.from({ length: labelCount + 1 }, (_, i) => Math.round((i / labelCount) * lastIndex));

  // Changing the period can leave the pointer on a day that no longer exists.
  const active = activeIndex === null ? null : Math.min(activeIndex, lastIndex);
  const activePoint = active === null ? null : points[active];

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const left = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const index = Math.round(((left - MARGIN.left) / plotWidth) * lastIndex);
    setActiveIndex(Math.min(lastIndex, Math.max(0, index)));
  }

  function followKeys(event: KeyboardEvent) {
    const from = active ?? lastIndex;
    const targets: Record<string, number> = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: lastIndex };
    if (!(event.key in targets)) return;
    event.preventDefault();
    setActiveIndex(Math.min(lastIndex, Math.max(0, targets[event.key])));
  }

  const readout = activePoint ?? points[lastIndex];

  return (
    <section aria-label="Sales per day" className="mt-10">
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-pine-soft">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 bg-webbing" /> This period
        </span>
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 bg-[#7f9b93]" /> Period before
        </span>
      </div>

      <div
        ref={ref}
        className="relative mt-3 touch-pan-y"
        role="slider"
        tabIndex={0}
        aria-label="Day in the sales chart"
        aria-valuemin={0}
        aria-valuemax={lastIndex}
        aria-valuenow={active ?? lastIndex}
        aria-valuetext={`${formatDay(readout.day)}: ${formatMoney(readout.cents)}. ${formatDay(readout.previousDay)}: ${formatMoney(readout.previousCents)}.`}
        onPointerMove={followPointer}
        onPointerDown={followPointer}
        onPointerLeave={() => setActiveIndex(null)}
        onFocus={() => setActiveIndex((current) => current ?? lastIndex)}
        onBlur={() => setActiveIndex(null)}
        onKeyDown={followKeys}
      >
        <svg aria-hidden viewBox={`0 0 ${width} ${HEIGHT}`} height={HEIGHT} className="block w-full">
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={MARGIN.left} x2={width - MARGIN.right} y1={y(tick)} y2={y(tick)} className="stroke-pine-line" />
              <text x={MARGIN.left - 10} y={y(tick) + 4} textAnchor="end" className="fill-pine-soft text-xs">
                {formatMoney(tick)}
              </text>
            </g>
          ))}
          {labelIndexes.map((index) => (
            <text
              key={index}
              x={x(index)}
              y={HEIGHT - 6}
              textAnchor={index === 0 ? "start" : index === lastIndex ? "end" : "middle"}
              className="fill-pine-soft text-xs"
            >
              {formatDay(points[index].day)}
            </text>
          ))}
          <path d={line("previousCents")} className="fill-none stroke-[#7f9b93] stroke-[1.5]" strokeLinejoin="round" />
          <path d={`${line("cents")}L${x(lastIndex)},${baseline}L${x(0)},${baseline}Z`} className="fill-webbing/10" />
          <path
            d={line("cents")}
            className="fill-none stroke-webbing stroke-2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {active !== null && activePoint && (
            <g className="stroke-pine stroke-2">
              <line x1={x(active)} x2={x(active)} y1={MARGIN.top} y2={baseline} className="stroke-pine-soft stroke-1" />
              <circle cx={x(active)} cy={y(activePoint.previousCents)} r={5} className="fill-[#7f9b93]" />
              <circle cx={x(active)} cy={y(activePoint.cents)} r={5} className="fill-webbing" />
            </g>
          )}
        </svg>

        {active !== null && activePoint && (
          <div
            className="pointer-events-none absolute top-0 rounded bg-white px-3 py-2 text-sm text-ink shadow-lg"
            style={{
              width: TOOLTIP_WIDTH,
              left:
                x(active) + TOOLTIP_WIDTH + 14 > width ? Math.max(0, x(active) - TOOLTIP_WIDTH - 14) : x(active) + 14,
            }}
          >
            <TooltipRow color="bg-webbing" cents={activePoint.cents} day={activePoint.day} />
            <TooltipRow color="bg-[#7f9b93]" cents={activePoint.previousCents} day={activePoint.previousDay} />
          </div>
        )}
      </div>

      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer text-pine-soft hover:text-white">
          Show these numbers as a table
        </summary>
        <div
          className="mt-3 max-h-72 max-w-xl overflow-y-auto"
          tabIndex={0}
          role="region"
          aria-label="Sales per day, table"
        >
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-pine text-pine-soft">
              <tr>
                <th className="py-2 font-medium">Day</th>
                <th className="py-2 text-right font-medium">Sales</th>
                <th className="py-2 text-right font-medium">Compared day</th>
                <th className="py-2 pr-3 text-right font-medium">Sales</th>
              </tr>
            </thead>
            <tbody>
              {points.map((point) => (
                <tr key={point.day} className="border-t border-pine-line">
                  <td className="py-1.5">{formatDay(point.day)}</td>
                  <td className="py-1.5 text-right">{formatMoney(point.cents)}</td>
                  <td className="py-1.5 text-right">{formatDay(point.previousDay)}</td>
                  <td className="py-1.5 pr-3 text-right">{formatMoney(point.previousCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

function TooltipRow({ color, cents, day }: { color: string; cents: number; day: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-0.5 w-3.5 ${color}`} />
      <span className="font-bold">{formatMoney(cents)}</span>
      <span className="ml-auto text-ink-soft">{formatDay(day)}</span>
    </div>
  );
}
