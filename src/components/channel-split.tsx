import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney, formatPercent } from "@/lib/format";
import type { ChannelSales } from "@/lib/sales";
import { ShareBar } from "./share-bar";

export function ChannelSplit({ channels }: { channels: ChannelSales[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Channels</CardTitle>
        <CardDescription>Share of sales in this period</CardDescription>
      </CardHeader>
      <CardContent>
        <ul aria-label="Channels" className="grid gap-4">
          {channels.map(({ channel, share, cents }) => (
            <ShareBar
              key={channel}
              name={channel}
              detail={formatPercent(share)}
              value={formatMoney(cents)}
              ratio={share}
            />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
