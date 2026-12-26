"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { CARRIERS, type Shipment } from "@/lib/orders";
import { shipmentSchema } from "@/lib/shipment-schema";

const FIELD = "mt-1 w-full rounded border border-ink-soft bg-white px-3 py-2 aria-invalid:border-alert";

export function ShipmentForm({ onSubmit }: { onSubmit: (shipment: Shipment) => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Shipment>({ resolver: zodResolver(shipmentSchema), defaultValues: { trackingNumber: "" } });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <h3 className="text-lg font-bold">Ship this order</h3>
      <div>
        <label htmlFor="carrier">Carrier</label>
        <select
          id="carrier"
          aria-invalid={!!errors.carrier}
          aria-describedby="carrier-error"
          className={FIELD}
          {...register("carrier")}
        >
          <option value="">Choose one</option>
          {CARRIERS.map((carrier) => (
            <option key={carrier}>{carrier}</option>
          ))}
        </select>
        <FieldError id="carrier-error" message={errors.carrier?.message} />
      </div>
      <div>
        <label htmlFor="tracking">Tracking number</label>
        <input
          id="tracking"
          autoComplete="off"
          aria-invalid={!!errors.trackingNumber}
          aria-describedby="tracking-error"
          className={FIELD}
          {...register("trackingNumber")}
        />
        <FieldError id="tracking-error" message={errors.trackingNumber?.message} />
      </div>
      <button
        type="submit"
        className="w-full cursor-pointer rounded bg-pine px-4 py-3 font-semibold text-white hover:bg-ink"
      >
        Mark as shipped
      </button>
    </form>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <p id={id} className="mt-1 text-sm text-alert">
      {message}
    </p>
  );
}
