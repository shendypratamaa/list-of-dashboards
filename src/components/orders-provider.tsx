"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useLoad, type LoadState } from "@/hooks/use-load";
import { fetchOrders } from "@/lib/api";
import { shipOrder, type Order, type Shipment } from "@/lib/orders";

type OrdersContextValue = {
  state: LoadState<Order[]>;
  retry: () => void;
  ship: (id: string, shipment: Shipment) => void;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

/** Shared by Sales, Orders and the sidebar, so orders load once and a shipped order updates everywhere. */
export function OrdersProvider({ children }: { children: ReactNode }) {
  const { state, retry, update } = useLoad(fetchOrders);
  const ship = (id: string, shipment: Shipment) => update((orders) => shipOrder(orders, id, shipment));

  return <OrdersContext value={{ state, retry, ship }}>{children}</OrdersContext>;
}

export function useOrders(): OrdersContextValue {
  const value = useContext(OrdersContext);
  if (!value) throw new Error("useOrders needs an OrdersProvider above it.");
  return value;
}
