import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { plural } from "@/lib/format";
import type { Order } from "@/lib/orders";

export function CustomerCell({ order }: { order: Order }) {
  const initials = order.customer
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <span className="flex items-center gap-3">
      <Avatar aria-hidden className="hidden sm:flex">
        <AvatarFallback className="text-xs">{initials}</AvatarFallback>
      </Avatar>
      <span className="grid min-w-0">
        <span className="truncate font-medium">{order.customer}</span>
        <span className="text-xs text-muted-foreground">{order.city}</span>
      </span>
    </span>
  );
}

export function ItemsCell({ order }: { order: Order }) {
  const [first] = order.lines;
  const units = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  const others = units - first.quantity;

  return (
    <span className="grid">
      <span>
        {first.quantity} × {first.product}
      </span>
      {others > 0 && <span className="text-xs text-muted-foreground">and {plural(others, "more item")}</span>}
    </span>
  );
}
