"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { Field } from "@/components/Field";
import { FormActions } from "@/components/FormActions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createFlight, lookupFlightAction } from "./actions";

export function NewFlightForm({ tripId, date }: { tripId: string; date: string }) {
  const [state, action, pending] = useActionState(createFlight.bind(null, tripId, date), null);
  const errors: Record<string, string | undefined> = state?.errors ?? {};
  const values = state?.values ?? {};
  const invalid = (name: string) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const formRef = useRef<HTMLFormElement>(null);
  const [looking, startLookup] = useTransition();
  const [lookupError, setLookupError] = useState<string | null>(null);
  const fillFromLookup = () => {
    const form = formRef.current;
    if (!form) return;
    setLookupError(null);
    startLookup(async () => {
      const result = await lookupFlightAction(tripId, date, new FormData(form).get("flightNumber")?.toString() ?? "");
      if ("error" in result) return setLookupError(result.error);
      for (const [name, value] of Object.entries(result.data)) {
        const input = form.elements.namedItem(name);
        if (input instanceof HTMLInputElement && (name !== "airline" || !input.value)) input.value = value;
      }
    });
  };
  return (
    <form ref={formRef} action={action} className="flex flex-col gap-5">
      <Field name="airline" label="Airline" error={errors.airline}>
        <Input id="airline" name="airline" required defaultValue={values.airline} className="h-11" {...invalid("airline")} />
      </Field>
      <Field name="flightNumber" label="Flight number (optional)" error={errors.flightNumber}>
        <Input id="flightNumber" name="flightNumber" defaultValue={values.flightNumber} className="h-11" placeholder="TP123" {...invalid("flightNumber")} />
      </Field>
      <div className="flex flex-col gap-2">
        <Button type="button" variant="outline" size="lg" disabled={looking} onClick={fillFromLookup} className="h-11 sm:w-fit">
          {looking ? "Searching…" : "Find flight details"}
        </Button>
        {lookupError && (
          <p role="alert" className="text-sm text-destructive">
            {lookupError}
          </p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="originAirport" label="From (IATA)" error={errors.originAirport}>
          <Input id="originAirport" name="originAirport" required defaultValue={values.originAirport} className="h-11 uppercase" maxLength={3} placeholder="LIS" autoCapitalize="characters" {...invalid("originAirport")} />
        </Field>
        <Field name="destinationAirport" label="To (IATA)" error={errors.destinationAirport}>
          <Input id="destinationAirport" name="destinationAirport" required defaultValue={values.destinationAirport} className="h-11 uppercase" maxLength={3} placeholder="GRU" autoCapitalize="characters" {...invalid("destinationAirport")} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="departureTime" label="Departure time" error={errors.departureTime}>
          <Input id="departureTime" name="departureTime" type="time" required defaultValue={values.departureTime} className="h-11" {...invalid("departureTime")} />
        </Field>
        <Field name="departsZone" label="Departure zone" error={errors.departsZone}>
          <Input id="departsZone" name="departsZone" required defaultValue={values.departsZone} className="h-11" placeholder="Europe/Lisbon" autoCapitalize="none" {...invalid("departsZone")} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="arrivalDate" label="Arrival date" error={errors.arrivalDate}>
          <Input id="arrivalDate" name="arrivalDate" type="date" required defaultValue={values.arrivalDate} className="h-11" {...invalid("arrivalDate")} />
        </Field>
        <Field name="arrivalTime" label="Arrival time" error={errors.arrivalTime}>
          <Input id="arrivalTime" name="arrivalTime" type="time" required defaultValue={values.arrivalTime} className="h-11" {...invalid("arrivalTime")} />
        </Field>
      </div>
      <Field name="arrivesZone" label="Arrival zone" error={errors.arrivesZone}>
        <Input id="arrivesZone" name="arrivesZone" required defaultValue={values.arrivesZone} className="h-11" placeholder="Europe/Lisbon" autoCapitalize="none" {...invalid("arrivesZone")} />
      </Field>
      <Field name="confirmationCode" label="Confirmation code (optional)" error={errors.confirmationCode}>
        <Input id="confirmationCode" name="confirmationCode" defaultValue={values.confirmationCode} className="h-11" {...invalid("confirmationCode")} />
      </Field>
      <FormActions pending={pending} submitLabel="Add flight" cancelHref={`/trips/${tripId}`} />
    </form>
  );
}
