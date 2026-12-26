import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function ChangeBadge({ ratio }: { ratio: number }) {
  // Uses the rounded number, so a badge that says 0% never shows an arrow.
  const percent = Math.round(ratio * 100);
  if (percent === 0) return <Badge variant="outline">0%</Badge>;

  const Icon = percent < 0 ? TrendingDownIcon : TrendingUpIcon;
  return (
    <Badge variant="outline" className="tabular-nums">
      <Icon aria-hidden />
      {percent < 0 ? "−" : "+"}
      {Math.abs(percent)}%
    </Badge>
  );
}
