"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CARRIERS, type Shipment } from "@/lib/orders";
import { shipmentSchema } from "@/lib/shipment-schema";

type FormInput = z.input<typeof shipmentSchema>;

export function ShipmentForm({ onSubmit }: { onSubmit: (shipment: Shipment) => void }) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput, unknown, Shipment>({
    resolver: zodResolver(shipmentSchema),
    defaultValues: { trackingNumber: "" },
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <Field data-invalid={!!errors.carrier}>
          <FieldLabel htmlFor="carrier">Carrier</FieldLabel>
          <Controller
            control={control}
            name="carrier"
            render={({ field }) => (
              <Select value={field.value ?? null} onValueChange={field.onChange}>
                <SelectTrigger id="carrier" ref={field.ref} onBlur={field.onBlur} aria-invalid={!!errors.carrier}>
                  <SelectValue placeholder="Choose a carrier" />
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false}>
                  {CARRIERS.map((carrier) => (
                    <SelectItem key={carrier} value={carrier}>
                      {carrier}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.carrier]} />
        </Field>
        <Field data-invalid={!!errors.trackingNumber}>
          <FieldLabel htmlFor="tracking">Tracking number</FieldLabel>
          <Input
            id="tracking"
            autoComplete="off"
            aria-invalid={!!errors.trackingNumber}
            {...register("trackingNumber")}
          />
          <FieldError errors={[errors.trackingNumber]} />
        </Field>
        <Button type="submit" size="lg">
          Mark as shipped
        </Button>
      </FieldGroup>
    </form>
  );
}
