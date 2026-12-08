"use client";

import { useActionState } from "react";
import { Field } from "@/components/Field";
import { FormActions } from "@/components/FormActions";
import { Input } from "@/components/ui/input";
import { createFlight } from "./actions";

export function NewFlightForm({ tripId, date }: { tripId: string; date: string }) {
  const [state, action, pending] = useActionState(createFlight.bind(null, tripId, date), null);
  const errors: Record<string, string | undefined> = state?.errors ?? {};
  const values = state?.values ?? {};
  const invalid = (name: string) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  return (
    <form action={action} className="flex flex-col gap-5">
      <Field name="airline" label="Airline" error={errors.airline}>
        <Input id="airline" name="airline" required defaultValue={values.airline} className="h-11" {...invalid("airline")} />
      </Field>
      <Field name="flightNumber" label="Flight number (optional)" error={errors.flightNumber}>
        <Input id="flightNumber" name="flightNumber" defaultValue={values.flightNumber} className="h-11" {...invalid("flightNumber")} />
      </Field>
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
