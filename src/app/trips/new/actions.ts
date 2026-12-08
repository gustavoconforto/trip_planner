"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { trips } from "@/lib/schema";
import { parseTripInput, type TripInputErrors } from "@/lib/tripInput";

export type CreateTripState = { errors: TripInputErrors; values: Record<string, string> } | null;

export async function createTrip(_previous: CreateTripState, formData: FormData): Promise<CreateTripState> {
  const parsed = parseTripInput(formData);
  if (parsed.errors) {
    const values = Object.fromEntries([...formData].filter(([, v]) => typeof v === "string")) as Record<string, string>;
    return { errors: parsed.errors, values };
  }
  await db.insert(trips).values(parsed.data);
  redirect("/trips");
}
