import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { trips } from "@/lib/schema";
import { tripDays } from "@/lib/tripDays";

/** The trip when `date` is one of its days, otherwise undefined. */
export async function findTripDay(tripId: string, date: string) {
  const [trip] = await db.select().from(trips).where(eq(trips.id, tripId));
  return trip && tripDays(trip.startDate, trip.endDate).includes(date) ? trip : undefined;
}
