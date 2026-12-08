"use client";

import { useActionState } from "react";
import { Field } from "@/components/Field";
import { FormActions } from "@/components/FormActions";
import { Input } from "@/components/ui/input";
import { createLodging } from "./actions";

export function NewLodgingForm({ tripId, date }: { tripId: string; date: string }) {
  const [state, action, pending] = useActionState(createLodging.bind(null, tripId, date), null);
  const errors: Record<string, string | undefined> = state?.errors ?? {};
  const values = state?.values ?? {};
  const invalid = (name: string) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  return (
    <form action={action} className="flex flex-col gap-5">
      <Field name="name" label="Name" error={errors.name}>
        <Input id="name" name="name" required defaultValue={values.name} className="h-11" {...invalid("name")} />
      </Field>
      <Field name="address" label="Address (optional)" error={errors.address}>
        <Input id="address" name="address" defaultValue={values.address} className="h-11" {...invalid("address")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="checkInTime" label="Check-in time" error={errors.checkInTime}>
          <Input id="checkInTime" name="checkInTime" type="time" required defaultValue={values.checkInTime} className="h-11" {...invalid("checkInTime")} />
        </Field>
        <Field name="zone" label="Time zone" error={errors.zone}>
          <Input id="zone" name="zone" required defaultValue={values.zone} className="h-11" placeholder="Europe/Lisbon" autoCapitalize="none" {...invalid("zone")} />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="checkOutDate" label="Check-out date" error={errors.checkOutDate}>
          <Input id="checkOutDate" name="checkOutDate" type="date" required defaultValue={values.checkOutDate} className="h-11" {...invalid("checkOutDate")} />
        </Field>
        <Field name="checkOutTime" label="Check-out time" error={errors.checkOutTime}>
          <Input id="checkOutTime" name="checkOutTime" type="time" required defaultValue={values.checkOutTime} className="h-11" {...invalid("checkOutTime")} />
        </Field>
      </div>
      <Field name="confirmationCode" label="Confirmation code (optional)" error={errors.confirmationCode}>
        <Input id="confirmationCode" name="confirmationCode" defaultValue={values.confirmationCode} className="h-11" {...invalid("confirmationCode")} />
      </Field>
      <FormActions pending={pending} submitLabel="Add accommodation" cancelHref={`/trips/${tripId}`} />
    </form>
  );
}
