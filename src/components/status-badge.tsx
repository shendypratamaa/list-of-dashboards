import { CircleCheckIcon, ClockIcon, TruckIcon, Undo2Icon, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { STATUS_LABELS, type OrderStatus } from "@/lib/orders";

const ICONS: Record<OrderStatus, LucideIcon> = {
  "to-ship": ClockIcon,
  shipped: TruckIcon,
  delivered: CircleCheckIcon,
  returned: Undo2Icon,
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const Icon = ICONS[status];
  return (
    <Badge variant="outline" className="text-muted-foreground">
      <Icon aria-hidden />
      {STATUS_LABELS[status]}
    </Badge>
  );
}
