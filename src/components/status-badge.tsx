import { CircleCheckIcon, ClockIcon, TruckIcon, Undo2Icon, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type OrderStatus } from "@/lib/orders";

const STYLES: Record<OrderStatus, { icon: LucideIcon; className: string }> = {
  "to-ship": { icon: ClockIcon, className: "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300" },
  shipped: { icon: TruckIcon, className: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300" },
  delivered: {
    icon: CircleCheckIcon,
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  returned: { icon: Undo2Icon, className: "bg-muted text-foreground" },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { icon: Icon, className } = STYLES[status];
  return (
    <Badge variant="secondary" className={className}>
      <Icon aria-hidden />
      {STATUS_LABELS[status]}
    </Badge>
  );
}
