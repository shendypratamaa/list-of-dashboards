import { CircleCheckIcon, OctagonXIcon, TriangleAlertIcon, type LucideIcon } from "lucide-react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  isOpen,
  lineOutput,
  lineStatus,
  lineTarget,
  openSeconds,
  type AndonCall,
  type Line,
  type LineStatus,
  type ShiftTime,
} from "@/lib/andon";
import { formatCount, formatDuration, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

const STATUS: Record<LineStatus, { label: string; icon: LucideIcon; badge: string; ring: string; station: string }> = {
  running: {
    label: "Running",
    icon: CircleCheckIcon,
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
    ring: "",
    station: "",
  },
  "needs-help": {
    label: "Needs help",
    icon: TriangleAlertIcon,
    badge: "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300",
    ring: "ring-amber-500/60",
    station: "border-amber-500/60 bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300",
  },
  stopped: {
    label: "Stopped",
    icon: OctagonXIcon,
    badge: "bg-red-600 text-white",
    ring: "ring-2 ring-red-500/70",
    station: "border-red-500 bg-red-600 text-white",
  },
};

type LineBoardProps = { lines: Line[]; calls: AndonCall[]; now: ShiftTime };

export function LineBoard({ lines, calls, now }: LineBoardProps) {
  return (
    <ul aria-label="Production lines" className="grid gap-4 @lg/main:grid-cols-2 @7xl/main:grid-cols-3">
      {lines.map((line) => (
        <li key={line.id}>
          <LineCard line={line} calls={calls.filter((call) => call.lineId === line.id)} now={now} />
        </li>
      ))}
    </ul>
  );
}

function LineCard({ line, calls, now }: { line: Line; calls: AndonCall[]; now: ShiftTime }) {
  const { label, icon: Icon, badge, ring } = STATUS[lineStatus(calls, line.id)];
  const open = calls.filter(isOpen);
  const output = lineOutput(line);
  const target = lineTarget(line);

  return (
    <Card className={cn("h-full transition-shadow duration-300", ring)}>
      <CardHeader>
        <CardTitle>{line.name}</CardTitle>
        <CardDescription>{line.product}</CardDescription>
        <CardAction className={cn("flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium", badge)}>
          <Icon aria-hidden className="size-4" />
          {label}
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-1.5">
          <div className="flex items-baseline justify-between">
            <span>
              <span className="font-medium tabular-nums">{formatCount(output)}</span>{" "}
              <span className="text-muted-foreground tabular-nums">of {formatCount(target)} units</span>
            </span>
            <span className="font-medium tabular-nums">{formatPercent(output / target)}</span>
          </div>
          <span aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
            <span
              className="block h-full rounded-full bg-chart-1"
              style={{ width: `${Math.min(100, (output / target) * 100)}%` }}
            />
          </span>
        </div>
        <ul aria-label={`${line.name} stations`} className="grid grid-cols-4 gap-1.5 text-center text-xs">
          {line.stations.map((station) => {
            const call = open.find((candidate) => candidate.station === station);
            return (
              <li
                key={station}
                className={cn(
                  "grid gap-0.5 rounded-md border px-1 py-1.5 text-muted-foreground transition-colors",
                  call && STATUS[call.stopsLine ? "stopped" : "needs-help"].station,
                )}
              >
                <span className="truncate font-medium">{station}</span>
                <span className="tabular-nums">{call ? formatDuration(openSeconds(call, now)) : "OK"}</span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
