type BarListProps = { label: string; rows: { name: string; value: string; detail: string; amount: number }[] };

/** Rows with a soft bar behind the name. Compares rows by amount. */
export function BarList({ label, rows }: BarListProps) {
  const highest = Math.max(...rows.map((row) => row.amount));

  return (
    <ul aria-label={label} className="grid gap-1.5">
      {rows.map(({ name, value, detail, amount }) => (
        <li key={name} className="flex h-9 items-center gap-3">
          <span className="relative flex h-full min-w-0 flex-1 items-center">
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 rounded-md bg-chart-1/15 transition-[width] duration-500 ease-out motion-reduce:transition-none dark:bg-chart-1/25"
              style={{ width: `${(amount / highest) * 100}%` }}
            />
            <span className="relative truncate px-3 font-medium">{name}</span>
          </span>
          <span className="w-14 text-right font-medium tabular-nums">{value}</span>
          <span className="w-9 text-right text-muted-foreground tabular-nums">{detail}</span>
        </li>
      ))}
    </ul>
  );
}
