"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { createTrip } from "./actions";

function Field({ name, label, error, children }: { name: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={name}>{label}</Label>
      {children}
      {error && (
        <p id={`${name}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function NewTripForm() {
  const [state, action, pending] = useActionState(createTrip, null);
  const errors = state?.errors ?? {};
  const values = state?.values ?? {};
  const invalid = (name: keyof typeof errors) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form action={action} className="flex flex-col gap-5">
      <Field name="name" label="Name" error={errors.name}>
        <Input id="name" name="name" required defaultValue={values.name} className="h-11" {...invalid("name")} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="startDate" label="Start date" error={errors.startDate}>
          <Input id="startDate" name="startDate" type="date" required defaultValue={values.startDate} className="h-11" {...invalid("startDate")} />
        </Field>
        <Field name="endDate" label="End date" error={errors.endDate}>
          <Input id="endDate" name="endDate" type="date" required defaultValue={values.endDate} className="h-11" {...invalid("endDate")} />
        </Field>
      </div>
      <Field name="mainCurrency" label="Main currency" error={errors.mainCurrency}>
        <Input
          id="mainCurrency"
          name="mainCurrency"
          required
          maxLength={3}
          placeholder="EUR"
          autoCapitalize="characters"
          defaultValue={values.mainCurrency}
          className="h-11 uppercase"
          {...invalid("mainCurrency")}
        />
      </Field>
      <Field name="notes" label="Notes (optional)">
        <Textarea id="notes" name="notes" defaultValue={values.notes} />
      </Field>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" disabled={pending} className="h-11 sm:w-fit">
          {pending ? "Saving…" : "Create trip"}
        </Button>
        <Link href="/trips" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 sm:w-fit")}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
