"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { formValues, type FormState } from "@/lib/formField";
import { parseFlightInput, type FlightInputErrors } from "@/lib/flightInput";
import { flights } from "@/lib/schema";
import { findTripDay } from "@/lib/tripDay";

export async function createFlight(
  tripId: string,
  date: string,
  _previous: FormState<FlightInputErrors>,
  formData: FormData,
): Promise<FormState<FlightInputErrors>> {
  if (!(await findTripDay(tripId, date))) throw new Error("Day is not part of this trip.");
  const parsed = parseFlightInput(formData, date);
  if (parsed.errors) return { errors: parsed.errors, values: formValues(formData) };
  await db.insert(flights).values({ ...parsed.data, tripId });
  redirect(`/trips/${tripId}`);
}
