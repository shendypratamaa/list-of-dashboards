import type { Order } from "./orders";
import { createSampleOrders } from "./sample-orders";

const SIMULATED_DELAY_MS = 900;

/** Stands in for a real API. Replace the body with a fetch call to connect a backend. */
export async function fetchOrders(): Promise<Order[]> {
  await new Promise((resolve) => setTimeout(resolve, SIMULATED_DELAY_MS));
  return createSampleOrders();
}
