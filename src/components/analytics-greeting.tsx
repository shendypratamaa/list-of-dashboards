import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { AnalyticsSummary } from "@/lib/analytics";
import { changeRatio } from "@/lib/sales";
import { DevicesDonut } from "./devices-donut";

type AnalyticsGreetingProps = { summary: AnalyticsSummary; period: number };

/** Render it only after loading: the greeting uses the visitor's clock, which the static page cannot know. */
export function AnalyticsGreeting({ summary, period }: AnalyticsGreetingProps) {
  const { current, previous, sources, devices } = summary;

  return (
    <GreetingRow>
      <Card className="relative justify-center overflow-hidden @5xl/main:col-span-2">
        <CardContent className="flex items-center justify-between gap-6 @3xl/main:px-6">
          <div className="grid justify-items-start gap-2">
            <h2 className="text-xl font-semibold tracking-tight">{greetingFor(new Date().getHours())}, Shendy</h2>
            <p className="max-w-md text-muted-foreground">
              {describeVisitors(current.visitors, previous.visitors)} in the last {period} days. Most of them came from{" "}
              {sources[0].name}.
            </p>
            <Link href="/orders/" className={buttonVariants({ className: "mt-2" })}>
              See orders to ship
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </div>
          <DevicesDrawing />
        </CardContent>
      </Card>
      <DevicesDonut devices={devices} visitors={current.visitors} />
    </GreetingRow>
  );
}

export function greetingFor(hour: number): string {
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function describeVisitors(now: number, before: number): string {
  const percent = Math.round((changeRatio(now, before) ?? 0) * 100);
  if (percent === 0) return "Visitors stayed the same";
  return `Visitors are ${percent > 0 ? "up" : "down"} ${Math.abs(percent)}%`;
}

export function AnalyticsGreetingSkeleton() {
  return (
    <GreetingRow>
      <Skeleton className="h-45 rounded-xl @5xl/main:col-span-2" />
      <Skeleton className="h-45 rounded-xl" />
    </GreetingRow>
  );
}

function GreetingRow({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 @5xl/main:grid-cols-3">{children}</div>;
}

/** A laptop with a phone beside it, the kind of products this made-up shop sells. */
function DevicesDrawing() {
  return (
    <svg
      viewBox="0 0 220 130"
      aria-hidden
      className="hidden h-32 shrink-0 fill-none stroke-foreground stroke-3 @xl/main:block"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="168" cy="38" r="26" className="fill-chart-2/25 stroke-none" />
      <path d="M8 120H212" className="stroke-border" />
      <rect x="34" y="34" width="110" height="72" rx="6" className="fill-background" />
      <rect x="42" y="42" width="94" height="56" rx="2" className="fill-chart-1 stroke-none" />
      <path d="M42 98 84 58 110 82 122 72 136 84V98Z" className="fill-chart-2 stroke-none" />
      <path d="M20 106H158L152 118H26Z" className="fill-background" />
      <rect x="156" y="48" width="38" height="70" rx="8" className="fill-background" />
      <rect x="163" y="58" width="24" height="48" rx="2" className="fill-chart-2 stroke-none" />
      <path d="M171 112H179" className="stroke-muted-foreground" />
    </svg>
  );
}
