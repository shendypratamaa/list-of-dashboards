import { CheckIcon } from "lucide-react";
import type { OrderStatus } from "@/lib/orders";
import { cn } from "@/lib/utils";

const STEPS: Record<OrderStatus, { names: string[]; done: number }> = {
  "to-ship": { names: ["Ordered", "Shipped", "Delivered"], done: 1 },
  shipped: { names: ["Ordered", "Shipped", "Delivered"], done: 2 },
  delivered: { names: ["Ordered", "Shipped", "Delivered"], done: 3 },
  returned: { names: ["Ordered", "Shipped", "Returned"], done: 3 },
};

export function OrderSteps({ status }: { status: OrderStatus }) {
  const { names, done } = STEPS[status];

  return (
    <ol aria-label="Order progress" className="grid grid-cols-3">
      {names.map((name, index) => {
        const isDone = index < done;
        return (
          <li key={name} className="relative grid justify-items-center gap-1.5 text-xs">
            {index > 0 && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-3 right-[calc(50%+1rem)] left-[calc(-50%+1rem)] h-0.5 -translate-y-1/2 rounded-full",
                  isDone ? "bg-chart-1" : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative flex size-6 items-center justify-center rounded-full border-2",
                isDone && "border-chart-1 bg-chart-1 text-white",
              )}
            >
              {isDone && <CheckIcon aria-hidden className="size-3.5" />}
            </span>
            <span className={isDone ? "font-medium" : "text-muted-foreground"}>
              {name}
              <span className="sr-only">{isDone ? ", done" : ", not yet"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
