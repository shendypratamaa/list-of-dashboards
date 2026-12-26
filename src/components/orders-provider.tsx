"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { shipOrder, type Order, type Shipment } from "@/lib/orders";
import { fetchOrders } from "@/lib/orders-api";

type OrdersState = { status: "loading" } | { status: "failed" } | { status: "ready"; orders: Order[] };

type OrdersContextValue = {
  state: OrdersState;
  retry: () => void;
  ship: (id: string, shipment: Shipment) => void;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

/** Lives in the root layout, so orders load once and moving between pages shows no placeholder. */
export function OrdersProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OrdersState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    fetchOrders().then(
      (orders) => {
        if (!ignore) setState({ status: "ready", orders });
      },
      () => {
        if (!ignore) setState({ status: "failed" });
      },
    );
    return () => {
      ignore = true;
    };
  }, [attempt]);

  const retry = () => {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  };

  const ship = (id: string, shipment: Shipment) =>
    setState((current) =>
      current.status === "ready" ? { ...current, orders: shipOrder(current.orders, id, shipment) } : current,
    );

  return <OrdersContext value={{ state, retry, ship }}>{children}</OrdersContext>;
}

export function useOrders(): OrdersContextValue {
  const value = useContext(OrdersContext);
  if (!value) throw new Error("useOrders needs an OrdersProvider above it.");
  return value;
}
