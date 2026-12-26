import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { TextSkeleton } from "./text-skeleton";

export type BarListRow = {
  name: string;
  /** Shown in the tile before the name: an icon or a rank. */
  mark: ReactNode;
  note?: string;
  value: string;
  share: string;
  amount: number;
};

/** Rows with a thin bar under the name. Compares rows by amount. */
export function BarList({ label, rows }: { label: string; rows: BarListRow[] }) {
  const highest = Math.max(...rows.map((row) => row.amount));

  return (
    <ul aria-label={label} className="grid grid-cols-1 gap-4">
      {rows.map(({ name, mark, note, value, share, amount }) => (
        <li key={name} className="flex items-center gap-3">
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-medium text-muted-foreground tabular-nums [&_svg]:size-4"
          >
            {mark}
          </span>
          <span className="grid min-w-0 flex-1 grid-cols-1 gap-2">
            <span className="flex items-baseline gap-2">
              <span className="shrink-0 font-medium">{name}</span>
              {note && <span className="truncate text-xs text-muted-foreground">{note}</span>}
              <span className="ml-auto font-medium tabular-nums">{value}</span>
              <span className="w-8 shrink-0 text-right text-xs text-muted-foreground tabular-nums">{share}</span>
            </span>
            <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-muted">
              <span
                className="block h-full rounded-full bg-chart-1 transition-[width] duration-500 ease-out motion-reduce:transition-none"
                style={{ width: `${(amount / highest) * 100}%` }}
              />
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function BarListSkeleton({ count }: { count: number }) {
  return (
    <div className="grid gap-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-9 shrink-0 rounded-lg" />
          <span className="grid flex-1 gap-2">
            <span className="flex justify-between">
              <TextSkeleton>Google search</TextSkeleton>
              <TextSkeleton>20,317 27%</TextSkeleton>
            </span>
            <Skeleton className="h-1.5 rounded-full" />
          </span>
        </div>
      ))}
    </div>
  );
}
