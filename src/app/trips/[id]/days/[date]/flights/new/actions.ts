"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { formValues, type FormState } from "@/lib/formField";
import { parseFlightInput, type FlightInputErrors } from "@/lib/flightInput";
import { lookupFlight, normalizeFlightNumber, type FlightLookup } from "@/lib/flightLookup";
import { flights } from "@/lib/schema";
import { findTripDay } from "@/lib/tripDay";

export type FlightLookupResult = { data: FlightLookup } | { error: string };

/** Looks up the scheduled flight departing on the trip day; returns a user-facing error instead of throwing. */
export async function lookupFlightAction(tripId: string, date: string, flightNumber: string): Promise<FlightLookupResult> {
  if (!(await findTripDay(tripId, date))) throw new Error("Day is not part of this trip.");
  const normalized = normalizeFlightNumber(flightNumber);
  if (!normalized) return { error: "Enter the flight number with its carrier code, e.g. TP123." };
  try {
    const data = await lookupFlight(normalized, date);
    return data ? { data } : { error: `No flight ${normalized} found departing on ${date}.` };
  } catch (error) {
    console.error(error);
    return { error: "Flight lookup is unavailable right now. Fill the details in manually." };
  }
}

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
