"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { parseActivityInput, type ActivityInputErrors } from "@/lib/activityInput";
import { formValues, type FormState } from "@/lib/formField";
import { activities } from "@/lib/schema";
import { findTripDay } from "@/lib/tripDay";

export async function createActivity(
  tripId: string,
  date: string,
  _previous: FormState<ActivityInputErrors>,
  formData: FormData,
): Promise<FormState<ActivityInputErrors>> {
  if (!(await findTripDay(tripId, date))) throw new Error("Day is not part of this trip.");
  const parsed = parseActivityInput(formData, date);
  if (parsed.errors) return { errors: parsed.errors, values: formValues(formData) };
  await db.insert(activities).values({ ...parsed.data, tripId, status: "planned" });
  redirect(`/trips/${tripId}`);
}
