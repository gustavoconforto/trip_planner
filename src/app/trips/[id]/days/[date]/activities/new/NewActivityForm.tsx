"use client";

import { useActionState } from "react";
import { Field } from "@/components/Field";
import { FormActions } from "@/components/FormActions";
import { Input } from "@/components/ui/input";
import { activityCategories } from "@/lib/schema";
import { createActivity } from "./actions";

export function NewActivityForm({ tripId, date }: { tripId: string; date: string }) {
  const [state, action, pending] = useActionState(createActivity.bind(null, tripId, date), null);
  const errors = state?.errors ?? {};
  const values = state?.values ?? {};
  const invalid = (name: keyof typeof errors) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  return (
    <form action={action} className="flex flex-col gap-5">
      <Field name="title" label="Title" error={errors.title}>
        <Input id="title" name="title" required defaultValue={values.title} className="h-11" {...invalid("title")} />
      </Field>
      <Field name="category" label="Category" error={errors.category}>
        <select
          id="category"
          name="category"
          required
          defaultValue={values.category ?? "sight"}
          className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-base capitalize outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
          {...invalid("category")}
        >
          {activityCategories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="time" label="Start time" error={errors.time}>
          <Input id="time" name="time" type="time" required defaultValue={values.time} className="h-11" {...invalid("time")} />
        </Field>
        <Field name="zone" label="Time zone" error={errors.zone}>
          <Input
            id="zone"
            name="zone"
            required
            placeholder="Europe/Lisbon"
            autoCapitalize="none"
            defaultValue={values.zone}
            className="h-11"
            {...invalid("zone")}
          />
        </Field>
      </div>
      <FormActions pending={pending} submitLabel="Add activity" cancelHref={`/trips/${tripId}`} />
    </form>
  );
}
