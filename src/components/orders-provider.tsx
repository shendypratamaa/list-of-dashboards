"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { shipOrder, type Order, type Shipment } from "@/lib/orders";
import { fetchOrders } from "@/lib/orders-api";

type OrdersContextValue = {
  /** Null while the orders load. */
  orders: Order[] | null;
  ship: (id: string, shipment: Shipment) => void;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

/** Lives in the root layout, so orders load once and moving between pages shows no placeholder. */
export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    let ignore = false;
    fetchOrders().then((loaded) => {
      if (!ignore) setOrders(loaded);
    });
    return () => {
      ignore = true;
    };
  }, []);

  const ship = (id: string, shipment: Shipment) => setOrders((current) => current && shipOrder(current, id, shipment));

  return <OrdersContext value={{ orders, ship }}>{children}</OrdersContext>;
}

export function useOrders(): OrdersContextValue {
  const value = useContext(OrdersContext);
  if (!value) throw new Error("useOrders needs an OrdersProvider above it.");
  return value;
}
