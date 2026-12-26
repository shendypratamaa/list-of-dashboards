type ShareBarProps = { name: string; value: string; detail: string; ratio: number };

export function ShareBar({ name, value, detail, ratio }: ShareBarProps) {
  return (
    <li className="grid gap-1.5">
      <span className="flex items-baseline gap-2">
        <span className="font-medium">{name}</span>
        <span className="text-xs text-muted-foreground">{detail}</span>
        <span className="ml-auto font-medium tabular-nums">{value}</span>
      </span>
      <span aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
        <span className="block h-full rounded-full bg-chart-1" style={{ width: `${ratio * 100}%` }} />
      </span>
    </li>
  );
}
