import type { Order } from "./orders";
import { createSampleOrders } from "./sample-orders";

const SIMULATED_DELAY_MS = 900;

/** Stands in for a real API. Replace the body with a fetch call to connect a backend. */
export async function fetchOrders(): Promise<Order[]> {
  const url = new URL(window.location.href);
  const shouldFail = url.searchParams.get("simulate") === "error";
  await new Promise((resolve) => setTimeout(resolve, SIMULATED_DELAY_MS));

  if (shouldFail) {
    // Removed after one failure, so "Try again" succeeds.
    url.searchParams.delete("simulate");
    window.history.replaceState(null, "", url);
    throw new Error("Simulated network error");
  }
  return createSampleOrders();
}
