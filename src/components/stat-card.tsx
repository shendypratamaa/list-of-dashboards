import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPercent } from "@/lib/format";
import { TextSkeleton } from "./text-skeleton";

type StatCardProps = { label: string; value: string; note: string; change?: number | null };

export function StatCard({ label, value, note, change }: StatCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tracking-tight lg:text-3xl">{value}</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground">
        {typeof change === "number" && <Change ratio={change} />} {change === null ? "Nothing to compare with" : note}
      </CardContent>
    </Card>
  );
}

export function StatCardSkeleton({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tracking-tight lg:text-3xl">
          <TextSkeleton>{value}</TextSkeleton>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <TextSkeleton>{note}</TextSkeleton>
      </CardContent>
    </Card>
  );
}

function Change({ ratio }: { ratio: number }) {
  const Icon = ratio < 0 ? TrendingDownIcon : TrendingUpIcon;
  return (
    <span className="font-medium whitespace-nowrap text-foreground">
      <Icon aria-hidden className="mr-1 inline size-4 align-text-bottom" />
      {ratio < 0 ? "−" : "+"}
      {formatPercent(Math.abs(ratio))}
    </span>
  );
}
