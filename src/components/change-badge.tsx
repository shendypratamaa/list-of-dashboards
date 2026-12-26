import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function ChangeBadge({ ratio }: { ratio: number }) {
  // Compares the rounded number, so a badge that says 0% is never red or green.
  const percent = Math.round(ratio * 100);
  if (percent === 0) return <Badge variant="secondary">0%</Badge>;

  const Icon = percent < 0 ? TrendingDownIcon : TrendingUpIcon;
  const color =
    percent < 0
      ? "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300"
      : "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300";
  return (
    <Badge variant="secondary" className={`tabular-nums ${color}`}>
      <Icon aria-hidden />
      {percent < 0 ? "−" : "+"}
      {Math.abs(percent)}%
    </Badge>
  );
}
