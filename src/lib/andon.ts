/** Seconds since the shift started. */
export type ShiftTime = number;

/** The shift starts at 06:00. */
export const SHIFT_START_SECONDS = 6 * 3600;
/** Someone should answer a call within three minutes. */
export const RESPONSE_GOAL_SECONDS = 180;

export const CALL_REASONS = ["Machine", "Material", "Quality", "Help"] as const;
export type CallReason = (typeof CALL_REASONS)[number];

/** A call moves one way: waiting, then being fixed, then resolved. */
export type CallProgress =
  | { status: "waiting" }
  | { status: "fixing"; responder: string; answeredAt: ShiftTime }
  | { status: "resolved"; responder: string; answeredAt: ShiftTime; resolvedAt: ShiftTime };

export type AndonCall = {
  id: string;
  lineId: string;
  station: string;
  reason: CallReason;
  /** The operator stopped the line. Other calls ask for help while it keeps running. */
  stopsLine: boolean;
  openedAt: ShiftTime;
  progress: CallProgress;
};

export type Line = {
  id: string;
  name: string;
  product: string;
  stations: string[];
  hourlyTarget: number;
  /** Finished units for each full hour of the shift. */
  hourlyOutput: number[];
};

export type Shift = { lines: Line[]; calls: AndonCall[]; loadedAt: ShiftTime };

export type LineStatus = "running" | "needs-help" | "stopped";

export const isOpen = (call: AndonCall) => call.progress.status !== "resolved";

export function lineStatus(calls: AndonCall[], lineId: string): LineStatus {
  const open = calls.filter((call) => call.lineId === lineId && isOpen(call));
  if (open.some((call) => call.stopsLine)) return "stopped";
  return open.length > 0 ? "needs-help" : "running";
}

export function answerCall(calls: AndonCall[], id: string, responder: string, now: ShiftTime): AndonCall[] {
  return calls.map((call) =>
    call.id === id && call.progress.status === "waiting"
      ? { ...call, progress: { status: "fixing", responder, answeredAt: now } }
      : call,
  );
}

export function resolveCall(calls: AndonCall[], id: string, now: ShiftTime): AndonCall[] {
  return calls.map((call) =>
    call.id === id && call.progress.status === "fixing"
      ? { ...call, progress: { ...call.progress, status: "resolved", resolvedAt: now } }
      : call,
  );
}

/** How long a call has been open, or was open until it was resolved. */
export function openSeconds(call: AndonCall, now: ShiftTime): number {
  return (call.progress.status === "resolved" ? call.progress.resolvedAt : now) - call.openedAt;
}

/** Only calls that stopped the line count as downtime. */
export function downtimeSeconds(calls: AndonCall[], now: ShiftTime): number {
  return calls.filter((call) => call.stopsLine).reduce((sum, call) => sum + openSeconds(call, now), 0);
}

/** Null until someone has answered a call. */
export function averageResponseSeconds(calls: AndonCall[]): number | null {
  const waits = calls.flatMap(({ progress, openedAt }) =>
    progress.status === "waiting" ? [] : [progress.answeredAt - openedAt],
  );
  return waits.length === 0 ? null : waits.reduce((sum, wait) => sum + wait, 0) / waits.length;
}

export const lineOutput = (line: Line) => line.hourlyOutput.reduce((sum, units) => sum + units, 0);
export const lineTarget = (line: Line) => line.hourlyTarget * line.hourlyOutput.length;
