"use client";

import { Suspense, useMemo, type ReactNode } from "react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLoad } from "@/hooks/use-load";
import { useUrlFilter } from "@/hooks/use-url-filter";
import {
  DEVICES,
  FUNNEL_STEPS,
  summarizeVisits,
  type AnalyticsFilter,
  type AnalyticsSummary,
  type Ranked,
  type Visits,
} from "@/lib/analytics";
import { fetchVisits } from "@/lib/api";
import { formatCount, formatPercent } from "@/lib/format";
import { PERIOD_OPTIONS } from "@/lib/sales";
import { TODAY } from "@/lib/sample-orders";
import { analyticsUrlFilter } from "@/lib/url-filter";
import { AnalyticsGreeting, AnalyticsGreetingSkeleton } from "./analytics-greeting";
import { BarList } from "./bar-list";
import { BusiestDays, WEEKDAY_TITLES } from "./busiest-days";
import { FilterSelect } from "./filter-select";
import { LoadError } from "./load-error";
import { OrderPath, PATH_TITLES } from "./order-path";
import { PageHeader } from "./page-header";
import { PageBody, ThreeBlocks } from "./page-layout";
import { RankedBarsSkeleton } from "./ranked-bars";
import { VisitorsChart, VisitorsChartSkeleton } from "./visitors-chart";

const DEVICE_OPTIONS: { value: AnalyticsFilter["device"]; label: string }[] = [
  { value: "all", label: "All devices" },
  ...DEVICES.map((device) => ({ value: device, label: device })),
];

const ROWS = 6;
const PAGE_TITLES = { title: "Top pages", description: "Pages by number of views" };
const AUDIENCE_TITLES = { title: "Audience", description: "Where visitors come from" };

/** The static page is built without a URL query, so the filters appear once the browser reads it. */
export function AnalyticsView() {
  return (
    <Suspense fallback={<AnalyticsFallback />}>
      <FilteredAnalytics />
    </Suspense>
  );
}

function AnalyticsFallback() {
  return (
    <>
      <PageHeader title="Analytics">
        <Skeleton className="h-8 w-31" />
        <Skeleton className="h-8 w-30" />
      </PageHeader>
      <PageBody>
        <AnalyticsSkeleton />
      </PageBody>
    </>
  );
}

function FilteredAnalytics() {
  const { state, retry } = useLoad(fetchVisits);
  const [filter, setFilter] = useUrlFilter(analyticsUrlFilter);

  return (
    <>
      <PageHeader title="Analytics">
        <FilterSelect
          label="Period"
          value={filter.period}
          options={PERIOD_OPTIONS}
          onChange={(period) => setFilter({ ...filter, period })}
        />
        <FilterSelect
          label="Device"
          value={filter.device}
          options={DEVICE_OPTIONS}
          onChange={(device) => setFilter({ ...filter, device })}
        />
      </PageHeader>
      <PageBody>
        {state.status === "loading" && <AnalyticsSkeleton />}
        {state.status === "failed" && <LoadError onRetry={retry} />}
        {state.status === "ready" && <AnalyticsContent visits={state.data} filter={filter} />}
      </PageBody>
    </>
  );
}

function AnalyticsContent({ visits, filter }: { visits: Visits[]; filter: AnalyticsFilter }) {
  const summary = useMemo(() => summarizeVisits(visits, filter, TODAY), [visits, filter]);

  return (
    <>
      <AnalyticsGreeting summary={summary} period={filter.period} />
      <VisitorsChart summary={summary} filter={filter} />
      <ThreeBlocks>
        <OrderPath steps={summary.funnel} />
        <BusiestDays weekdays={summary.weekdays} />
      </ThreeBlocks>
      <TwoBlocks>
        <TopPages summary={summary} />
        <Audience summary={summary} />
      </TwoBlocks>
    </>
  );
}

function TwoBlocks({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 @5xl/main:grid-cols-2">{children}</div>;
}

const listRows = (ranked: Ranked[], total: number) =>
  ranked.slice(0, ROWS).map(({ name, count }) => ({
    name,
    value: formatCount(count),
    detail: formatPercent(count / total),
    amount: count,
  }));

function TopPages({ summary }: { summary: AnalyticsSummary }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{PAGE_TITLES.title}</CardTitle>
        <CardDescription>{PAGE_TITLES.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <BarList label={PAGE_TITLES.title} rows={listRows(summary.pages, summary.current.views)} />
      </CardContent>
    </Card>
  );
}

function Audience({ summary }: { summary: AnalyticsSummary }) {
  return (
    <Tabs defaultValue="sources">
      <Card className="flex-1">
        <CardHeader>
          <CardTitle>{AUDIENCE_TITLES.title}</CardTitle>
          <CardDescription>{AUDIENCE_TITLES.description}</CardDescription>
          <CardAction>
            <TabsList aria-label="Group visitors by">
              <TabsTrigger value="sources" className="px-2.5">
                Sources
              </TabsTrigger>
              <TabsTrigger value="cities" className="px-2.5">
                Cities
              </TabsTrigger>
            </TabsList>
          </CardAction>
        </CardHeader>
        <CardContent>
          <TabsContent value="sources">
            <BarList label="Sources" rows={listRows(summary.sources, summary.current.visitors)} />
          </TabsContent>
          <TabsContent value="cities">
            <BarList label="Cities" rows={listRows(summary.cities, summary.current.visitors)} />
          </TabsContent>
        </CardContent>
      </Card>
    </Tabs>
  );
}

function AnalyticsSkeleton() {
  return (
    <>
      <span role="status" className="sr-only">
        Loading analytics
      </span>
      <AnalyticsGreetingSkeleton />
      <VisitorsChartSkeleton />
      <ThreeBlocks>
        <RankedBarsSkeleton {...PATH_TITLES} count={FUNNEL_STEPS.length} className="@5xl/main:col-span-2" />
        <RankedBarsSkeleton {...WEEKDAY_TITLES} count={FUNNEL_STEPS.length} />
      </ThreeBlocks>
      <TwoBlocks>
        <RankedBarsSkeleton {...PAGE_TITLES} count={ROWS} />
        <RankedBarsSkeleton {...AUDIENCE_TITLES} count={ROWS} />
      </TwoBlocks>
    </>
  );
}
