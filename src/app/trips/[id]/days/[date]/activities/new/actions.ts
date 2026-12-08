"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { parseActivityInput, type ActivityInputErrors } from "@/lib/activityInput";
import { activities, trips } from "@/lib/schema";
import { tripDays } from "@/lib/tripDays";

export type CreateActivityState = { errors: ActivityInputErrors; values: Record<string, string> } | null;

export async function createActivity(
  tripId: string,
  date: string,
  _previous: CreateActivityState,
  formData: FormData,
): Promise<CreateActivityState> {
  const [trip] = await db.select().from(trips).where(eq(trips.id, tripId));
  if (!trip || !tripDays(trip.startDate, trip.endDate).includes(date)) throw new Error("Day is not part of this trip.");

  const parsed = parseActivityInput(formData, date);
  if (parsed.errors) {
    const values = Object.fromEntries([...formData].filter(([, v]) => typeof v === "string")) as Record<string, string>;
    return { errors: parsed.errors, values };
  }
  await db.insert(activities).values({ ...parsed.data, tripId, status: "planned" });
  redirect(`/trips/${tripId}`);
}
