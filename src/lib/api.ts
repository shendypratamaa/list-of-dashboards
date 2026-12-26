import type { Visits } from "./analytics";
import type { Shift } from "./andon";
import type { Order } from "./orders";
import { createSampleOrders } from "./sample-orders";
import { createSampleShift } from "./sample-shift";
import { createSampleVisits } from "./sample-visits";

const SIMULATED_DELAY_MS = 900;

/** Stands in for a network request. Add ?simulate=error to the address to make it fail once. */
async function simulateRequest<T>(createData: () => T): Promise<T> {
  const url = new URL(window.location.href);
  const shouldFail = url.searchParams.get("simulate") === "error";
  await new Promise((resolve) => setTimeout(resolve, SIMULATED_DELAY_MS));

  if (shouldFail) {
    // Removed after one failure, so "Try again" succeeds.
    url.searchParams.delete("simulate");
    window.history.replaceState(null, "", url);
    throw new Error("Simulated network error");
  }
  return createData();
}

// To connect a backend, replace each body with a fetch call.
export const fetchOrders = (): Promise<Order[]> => simulateRequest(createSampleOrders);
export const fetchVisits = (): Promise<Visits[]> => simulateRequest(createSampleVisits);
export const fetchShift = (): Promise<Shift> => simulateRequest(createSampleShift);
