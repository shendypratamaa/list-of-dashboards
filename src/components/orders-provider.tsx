"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { shipOrder, type Order, type Shipment } from "@/lib/orders";
import { createSampleOrders } from "@/lib/sample-orders";

type OrdersContextValue = {
  orders: Order[];
  ship: (id: string, shipment: Shipment) => void;
};

const OrdersContext = createContext<OrdersContextValue | null>(null);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState(createSampleOrders);
  const ship = (id: string, shipment: Shipment) => setOrders((current) => shipOrder(current, id, shipment));

  return <OrdersContext value={{ orders, ship }}>{children}</OrdersContext>;
}

export function useOrders(): OrdersContextValue {
  const value = useContext(OrdersContext);
  if (!value) throw new Error("useOrders needs an OrdersProvider above it.");
  return value;
}
