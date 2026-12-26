import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Order } from "@/lib/orders";
import { ordersToCsv } from "@/lib/orders-csv";

export function ExportButton({ orders }: { orders: Order[] }) {
  function download() {
    const url = URL.createObjectURL(new Blob([ordersToCsv(orders)], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "orders.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button variant="outline" disabled={orders.length === 0} onClick={download}>
      <DownloadIcon data-icon="inline-start" />
      Export CSV
    </Button>
  );
}
