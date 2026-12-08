"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { formValues, type FormState } from "@/lib/formField";
import { parseLodgingInput, type LodgingInputErrors } from "@/lib/lodgingInput";
import { lodgings } from "@/lib/schema";
import { findTripDay } from "@/lib/tripDay";

export async function createLodging(
  tripId: string,
  date: string,
  _previous: FormState<LodgingInputErrors>,
  formData: FormData,
): Promise<FormState<LodgingInputErrors>> {
  if (!(await findTripDay(tripId, date))) throw new Error("Day is not part of this trip.");
  const parsed = parseLodgingInput(formData, date);
  if (parsed.errors) return { errors: parsed.errors, values: formValues(formData) };
  await db.insert(lodgings).values({ ...parsed.data, tripId });
  redirect(`/trips/${tripId}`);
}
