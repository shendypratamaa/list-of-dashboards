import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  isOpen,
  openSeconds,
  RESPONSE_GOAL_SECONDS,
  SHIFT_START_SECONDS,
  type AndonCall,
  type Line,
  type ShiftTime,
} from "@/lib/andon";
import { formatClock, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

type CallsProps = { calls: AndonCall[]; lines: Line[]; now: ShiftTime };

const lineName = (lines: Line[], call: AndonCall) => lines.find((line) => line.id === call.lineId)?.name;

type OpenCallsProps = CallsProps & { onAnswer: (id: string) => void; onResolve: (id: string) => void };

export function OpenCalls({ calls, lines, now, onAnswer, onResolve }: OpenCallsProps) {
  // A stopped line costs the most, so it comes first. After that, the longest wait.
  const open = calls
    .filter(isOpen)
    .sort((a, b) => Number(b.stopsLine) - Number(a.stopsLine) || a.openedAt - b.openedAt);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Open calls</CardTitle>
        <CardDescription>Stopped lines first</CardDescription>
        <CardAction>
          <Badge variant={open.length > 0 ? "destructive" : "secondary"} className="tabular-nums">
            {open.length}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        {open.length === 0 && (
          <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
            No open calls. Every line is running.
          </p>
        )}
        <ul className="grid gap-3">
          {open.map((call) => (
            <li
              key={call.id}
              className={cn(
                "grid animate-in gap-3 rounded-lg border-l-4 bg-muted/50 p-3 duration-300 fade-in-0 motion-reduce:animate-none",
                call.stopsLine ? "border-red-500" : "border-amber-500",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="grid gap-0.5">
                  <span className="font-medium">
                    {lineName(lines, call)}, {call.station}
                  </span>
                  <span className="text-muted-foreground">
                    {call.reason}, {call.stopsLine ? "line stopped" : "line still running"}
                  </span>
                </div>
                <span
                  className={cn("text-2xl font-semibold tabular-nums", isOverdue(call, now) && "text-destructive")}
                >
                  {formatDuration(openSeconds(call, now))}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">
                  {call.progress.status === "waiting" ? "Nobody yet" : `With ${call.progress.responder}`}
                </span>
                {call.progress.status === "waiting" ? (
                  <Button size="sm" aria-label={`Respond to ${call.id}`} onClick={() => onAnswer(call.id)}>
                    Respond
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    aria-label={`Resolve ${call.id}`}
                    onClick={() => onResolve(call.id)}
                  >
                    Resolve
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

const isOverdue = (call: AndonCall, now: ShiftTime) =>
  call.progress.status === "waiting" && openSeconds(call, now) > RESPONSE_GOAL_SECONDS;

/** The list scrolls inside the card, which takes the height of the board beside it. */
export function ResolvedCalls({ calls, lines, now }: CallsProps) {
  const resolved = calls.filter((call) => !isOpen(call)).sort((a, b) => b.openedAt - a.openedAt);

  return (
    <Card className="flex-1 pb-0">
      <CardHeader>
        <CardTitle>Resolved this shift</CardTitle>
        <CardDescription>{resolved.length} calls, newest first</CardDescription>
      </CardHeader>
      <div className="relative min-h-80 flex-1 border-t">
        <ul className="absolute inset-0 divide-y overflow-y-auto [scrollbar-width:thin]">
          {resolved.map((call) => (
            <li key={call.id} className="flex items-center gap-3 px-4 py-2.5">
              <span className="text-muted-foreground tabular-nums">
                {formatClock(SHIFT_START_SECONDS + call.openedAt)}
              </span>
              <span className="grid min-w-0 flex-1">
                <span className="truncate font-medium">
                  {lineName(lines, call)}, {call.station}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {call.id}, {call.reason}
                  {call.stopsLine && ", line stopped"}
                </span>
              </span>
              <span className="tabular-nums">{formatDuration(openSeconds(call, now))}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
