import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoneyShort, formatPercent, plural } from "@/lib/format";
import { CHANNELS, type Channel } from "@/lib/orders";
import type { ChannelSales } from "@/lib/sales";

/** Fixed per channel, so a filter never changes the color of the channels that stay. */
const COLORS: Record<Channel, string> = {
  "Web shop": "bg-chart-1",
  Marketplace: "bg-chart-2",
  Business: "bg-chart-3",
};

type ChannelSplitProps = { title: string; description: string; channels: ChannelSales[] };

export function ChannelSplit({ title, description, channels }: ChannelSplitProps) {
  const shares = new Map(channels.map(({ channel, share }) => [channel, share]));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <div aria-hidden className="flex h-10 overflow-hidden rounded-lg bg-muted">
          {CHANNELS.map((channel) => (
            <span
              key={channel}
              className={`transition-[width] duration-500 ease-out motion-reduce:transition-none ${COLORS[channel]}`}
              style={{ width: `${(shares.get(channel) ?? 0) * 100}%` }}
            />
          ))}
        </div>
        <ul aria-label={title} className="flex flex-1 flex-col divide-y">
          {channels.map(({ channel, share, amount, orderCount }) => (
            <li key={channel} className="flex flex-1 items-center gap-3 py-2">
              <span aria-hidden className={`h-8 w-1 rounded-full ${COLORS[channel]}`} />
              <span className="grid">
                <span className="font-medium">{channel}</span>
                <span className="text-xs text-muted-foreground">
                  {plural(orderCount, "order")}, {formatMoneyShort(amount / orderCount)} on average
                </span>
              </span>
              <span className="ml-auto grid text-right tabular-nums">
                <span className="font-medium">{formatMoneyShort(amount)}</span>
                <span className="text-xs text-muted-foreground">{formatPercent(share)}</span>
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
