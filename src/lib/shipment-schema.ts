import { z } from "zod";
import { CARRIERS } from "./orders";

export const shipmentSchema = z.object({
  carrier: z.enum(CARRIERS, { error: "Choose a carrier." }),
  trackingNumber: z
    .string()
    .trim()
    .min(1, "Enter the tracking number from the label.")
    .regex(/^[A-Za-z0-9]*$/, "Use letters and digits only, without spaces.")
    .refine(
      (value) => value === "" || (value.length >= 8 && value.length <= 22),
      "Tracking numbers have 8 to 22 characters.",
    ),
});
