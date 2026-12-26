import type { Channel } from "@/lib/orders";
import { formatMoney, formatPercent } from "@/lib/format";
import type { ChannelSales } from "@/lib/sales";

const CHANNEL_COLORS: Record<Channel, string> = {
  "Web shop": "bg-moss",
  Marketplace: "bg-iris",
  "Bike shops": "bg-rose",
};

export function ChannelSplit({ channels }: { channels: ChannelSales[] }) {
  return (
    <section aria-labelledby="channels-title">
      <h2 id="channels-title" className="text-xl font-bold">
        Where it sold
      </h2>
      <div aria-hidden className="mt-5 flex h-7 gap-0.5">
        {channels.map(({ channel, share }) => (
          <span key={channel} className={`rounded ${CHANNEL_COLORS[channel]}`} style={{ width: `${share * 100}%` }} />
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
        {channels.map(({ channel, share, cents }) => (
          <li key={channel}>
            <span className="flex items-center gap-2 text-ink-soft">
              <span className={`size-2.5 rounded-xs ${CHANNEL_COLORS[channel]}`} />
              {channel}
            </span>
            <span className="font-semibold">
              {formatPercent(share)}, {formatMoney(cents)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
