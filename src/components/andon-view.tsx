"use client";

import { BellPlusIcon } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLoad } from "@/hooks/use-load";
import {
  answerCall,
  averageResponseSeconds,
  CALL_REASONS,
  downtimeSeconds,
  isOpen,
  lineOutput,
  lineStatus,
  lineTarget,
  resolveCall,
  RESPONSE_GOAL_SECONDS,
  SHIFT_START_SECONDS,
  type AndonCall,
  type Shift,
  type ShiftTime,
} from "@/lib/andon";
import { fetchShift } from "@/lib/api";
import { formatClock, formatCount, formatDuration, formatPercent, plural } from "@/lib/format";
import { NEXT_CALLS, RESPONDERS } from "@/lib/sample-shift";
import { OpenCalls, ResolvedCalls } from "./andon-calls";
import { ChartCardSkeleton } from "./chart-card-skeleton";
import { LineBoard } from "./line-board";
import { LoadError } from "./load-error";
import { OUTPUT_CHART_TITLES, OutputChart } from "./output-chart";
import { PageHeader } from "./page-header";
import { PageBody } from "./page-layout";
import { RankedBars, RankedBarsSkeleton } from "./ranked-bars";
import { StatStrip, type Stat } from "./stat-cards";
import { TextSkeleton } from "./text-skeleton";

const DOWNTIME_TITLES = { title: "Downtime by reason", description: "Minutes with a stopped line, this shift" };
const STAT_LABELS = ["Lines running", "Open calls", "Response time", "Output"];

export function AndonView() {
  const { state, retry, update } = useLoad(fetchShift);

  if (state.status === "ready") return <LiveShift shift={state.data} onChange={update} />;
  return (
    <>
      <PageHeader title="Andon monitoring" />
      <PageBody>{state.status === "failed" ? <LoadError onRetry={retry} /> : <AndonSkeleton />}</PageBody>
    </>
  );
}

/** The sample shift moves on in real time from the moment it loaded. */
function useShiftTime(loadedAt: ShiftTime): ShiftTime {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, []);
  return loadedAt + elapsed;
}

type LiveShiftProps = { shift: Shift; onChange: (change: (shift: Shift) => Shift) => void };

function LiveShift({ shift, onChange }: LiveShiftProps) {
  const now = useShiftTime(shift.loadedAt);
  const [simulatedCount, setSimulatedCount] = useState(0);
  const { lines, calls } = shift;

  const changeCalls = (change: (calls: AndonCall[]) => AndonCall[]) =>
    onChange((current) => ({ ...current, calls: change(current.calls) }));

  const simulateCall = () => {
    const next = NEXT_CALLS[simulatedCount % NEXT_CALLS.length];
    changeCalls((current) => [
      { ...next, id: `A${119 + simulatedCount}`, openedAt: now, progress: { status: "waiting" } },
      ...current,
    ]);
    setSimulatedCount(simulatedCount + 1);
  };

  const outputChart = useMemo(() => <OutputChart lines={lines} />, [lines]);
  const downtime = CALL_REASONS.map((reason) => {
    const stops = calls.filter((call) => call.reason === reason && call.stopsLine);
    return { reason, stopCount: stops.length, minutes: Math.round(downtimeSeconds(stops, now) / 60) };
  }).sort((a, b) => b.minutes - a.minutes);

  return (
    <>
      <PageHeader title="Andon monitoring">
        <span className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums lg:mr-2">
          <span aria-hidden className="size-2 animate-pulse rounded-full bg-emerald-500 motion-reduce:animate-none" />
          Live, {formatClock(SHIFT_START_SECONDS + now)}
        </span>
        <Button variant="outline" onClick={simulateCall} className="max-lg:ml-auto">
          <BellPlusIcon data-icon="inline-start" />
          Simulate a call
        </Button>
      </PageHeader>
      <PageBody>
        <BoardLayout
          calls={
            <>
              <OpenCalls
                calls={calls}
                lines={lines}
                now={now}
                onAnswer={(id) => {
                  const responder = RESPONDERS[Number(id.slice(1)) % RESPONDERS.length];
                  changeCalls((current) => answerCall(current, id, responder, now));
                }}
                onResolve={(id) => changeCalls((current) => resolveCall(current, id, now))}
              />
              <ResolvedCalls calls={calls} lines={lines} now={now} />
            </>
          }
          board={
            <>
              <StatStrip stats={shiftStats(shift, now)} />
              <LineBoard lines={lines} calls={calls} now={now} />
              <div className="grid grid-cols-1 gap-4 @5xl/main:grid-cols-2">
                {outputChart}
                <RankedBars
                  {...DOWNTIME_TITLES}
                  rows={downtime.map(({ reason, stopCount, minutes }) => ({
                    name: reason,
                    detail: plural(stopCount, "stop"),
                    value: `${minutes} min`,
                    amount: minutes,
                  }))}
                />
              </div>
            </>
          }
        />
      </PageBody>
    </>
  );
}

function shiftStats({ lines, calls }: Shift, now: ShiftTime): Stat[] {
  const statuses = lines.map((line) => lineStatus(calls, line.id));
  const stopped = statuses.filter((status) => status === "stopped").length;
  const needHelp = statuses.filter((status) => status === "needs-help").length;
  const open = calls.filter(isOpen);
  const waiting = open.filter((call) => call.progress.status === "waiting").length;
  const response = averageResponseSeconds(calls);
  const output = lines.reduce((sum, line) => sum + lineOutput(line), 0);
  const target = lines.reduce((sum, line) => sum + lineTarget(line), 0);

  return [
    {
      label: STAT_LABELS[0],
      value: `${lines.length - stopped} of ${lines.length}`,
      badge: stopped > 0 && <Badge variant="destructive">{stopped} stopped</Badge>,
      headline: `${Math.round(downtimeSeconds(calls, now) / 60)} min of downtime`,
      note: `${plural(needHelp, "running line")} waiting for help`,
    },
    {
      label: STAT_LABELS[1],
      value: formatCount(open.length),
      headline: waiting === 0 ? "Every call has a responder" : `${waiting} without a responder`,
      note: `${plural(calls.length, "call")} this shift`,
    },
    {
      label: STAT_LABELS[2],
      value: response === null ? "None yet" : formatDuration(response),
      headline:
        response !== null && response > RESPONSE_GOAL_SECONDS ? "Slower than the goal" : "Within the goal",
      note: `Goal: under ${formatDuration(RESPONSE_GOAL_SECONDS)} minutes`,
    },
    {
      label: STAT_LABELS[3],
      value: formatCount(output),
      badge: <Badge variant="outline">{formatPercent(output / target)}</Badge>,
      headline: output >= target ? "On target" : `${formatCount(target - output)} units behind`,
      note: `Target so far: ${formatCount(target)}`,
    },
  ];
}

/** Calls come first, because someone has to act on them. The board fills the rest. */
function BoardLayout({ calls, board }: { calls: ReactNode; board: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-4 @5xl/main:grid-cols-[22rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">{calls}</div>
      <div className="flex min-w-0 flex-col gap-4">{board}</div>
    </div>
  );
}

function AndonSkeleton() {
  return (
    <>
      <span role="status" className="sr-only">
        Loading the shift
      </span>
      <BoardLayout
        calls={
          <>
            <Skeleton className="h-70 rounded-xl" />
            <Skeleton className="min-h-80 flex-1 rounded-xl" />
          </>
        }
        board={
          <>
            <StatStrip
              stats={STAT_LABELS.map((label) => ({
                label,
                value: <TextSkeleton>1,115</TextSkeleton>,
                headline: <TextSkeleton>37 units behind</TextSkeleton>,
                note: null,
              }))}
            />
            <div className="grid gap-4 @lg/main:grid-cols-2 @7xl/main:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-48 rounded-xl" />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 @5xl/main:grid-cols-2">
              <ChartCardSkeleton {...OUTPUT_CHART_TITLES} />
              <RankedBarsSkeleton {...DOWNTIME_TITLES} count={CALL_REASONS.length} />
            </div>
          </>
        }
      />
    </>
  );
}
