// @vitest-environment node
import { beforeEach, describe, expect, test } from "vitest";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { activities, flights, payments, tripDestinations, trips } from "./schema";

let db: ReturnType<typeof drizzle>;
let tripId: string;

const trip = { name: "Portugal", startDate: "2027-03-10", endDate: "2027-03-20", mainCurrency: "BRL" };
const flight = () => ({
  tripId,
  airline: "TAP",
  originAirport: "GRU",
  destinationAirport: "LIS",
  departsAt: new Date("2027-03-10T22:00:00Z"),
  departsZone: "America/Sao_Paulo",
  arrivesAt: new Date("2027-03-11T11:00:00Z"),
  arrivesZone: "Europe/Lisbon",
  totalMinor: 50000,
  currency: "USD",
});
const payment = () => ({
  tripId,
  amountMinor: 25000,
  currency: "USD",
  mainAmountMinor: 136000,
  fxSource: "auto" as const,
  paidAt: new Date("2027-01-10T15:00:00Z"),
  zone: "America/Sao_Paulo",
  method: "card" as const,
  category: "flight" as const,
});

async function expectConstraint(query: Promise<unknown>, constraint: string) {
  const error: unknown = await query.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error, `expected ${constraint} to reject`).not.toBeNull();
  const cause = (error as { cause?: unknown }).cause ?? error;
  expect(String(cause)).toContain(constraint);
}

beforeEach(async () => {
  db = drizzle(":memory:");
  await migrate(db, { migrationsFolder: "drizzle" });
  [{ id: tripId }] = await db.insert(trips).values(trip).returning({ id: trips.id });
});

describe("trips", () => {
  test("rejects an end date before the start date", async () => {
    await expectConstraint(db.insert(trips).values({ ...trip, endDate: "2027-03-01" }), "trips_dates_ordered");
  });

  test("rejects a non-ISO main currency", async () => {
    await expectConstraint(db.insert(trips).values({ ...trip, mainCurrency: "brl" }), "trips_main_currency_code");
  });

  test("deleting a trip deletes its bookings and payments", async () => {
    const [f] = await db.insert(flights).values(flight()).returning();
    await db.insert(payments).values({ ...payment(), flightId: f.id });
    await db.delete(trips).where(eq(trips.id, tripId));
    expect(await db.select().from(flights)).toEqual([]);
    expect(await db.select().from(payments)).toEqual([]);
  });
});

describe("trip destinations", () => {
  test("rejects two destinations at the same position", async () => {
    const lisbon = { tripId, city: "Lisbon", countryCode: "PT", position: 0 };
    await db.insert(tripDestinations).values(lisbon);
    await expectConstraint(db.insert(tripDestinations).values({ ...lisbon, city: "Porto" }), "UNIQUE");
  });

  test("deleting a destination unlinks its activities", async () => {
    const [d] = await db
      .insert(tripDestinations)
      .values({ tripId, city: "Lisbon", countryCode: "PT", position: 0 })
      .returning();
    await db.insert(activities).values({ tripId, destinationId: d.id, title: "Belém", category: "sight" });
    await db.delete(tripDestinations).where(eq(tripDestinations.id, d.id));
    const [a] = await db.select().from(activities);
    expect(a.destinationId).toBeNull();
  });
});

describe("bookings", () => {
  test("round-trips instants as dates", async () => {
    const [f] = await db.insert(flights).values(flight()).returning();
    expect(f.arrivesAt.toISOString()).toBe("2027-03-11T11:00:00.000Z");
  });

  test("rejects an arrival before departure", async () => {
    await expectConstraint(
      db.insert(flights).values({ ...flight(), arrivesAt: new Date("2027-03-10T21:00:00Z") }),
      "flights_times_ordered",
    );
  });

  test("rejects a total without a currency", async () => {
    await expectConstraint(db.insert(flights).values({ ...flight(), currency: null }), "flights_price_pair");
  });

  test("rejects a scheduled activity without a zone", async () => {
    await expectConstraint(
      db.insert(activities).values({ tripId, title: "Fado", category: "food", startsAt: new Date() }),
      "activities_zone_with_start",
    );
  });

  test("rejects an unknown activity category", async () => {
    await expectConstraint(
      // @ts-expect-error unknown category on purpose
      db.insert(activities).values({ tripId, title: "Fado", category: "music" }),
      "activities_category",
    );
  });
});

describe("payments", () => {
  test("accepts a standalone expense with a description", async () => {
    await db.insert(payments).values({ ...payment(), category: "food", description: "Dinner at Taberna" });
    expect(await db.select().from(payments)).toHaveLength(1);
  });

  test("rejects a standalone expense without a description", async () => {
    await expectConstraint(db.insert(payments).values(payment()), "payments_standalone_described");
  });

  test("rejects a payment linked to two bookings", async () => {
    const [f] = await db.insert(flights).values(flight()).returning();
    const [a] = await db.insert(activities).values({ tripId, title: "Tour", category: "tour" }).returning();
    await expectConstraint(
      db.insert(payments).values({ ...payment(), flightId: f.id, activityId: a.id }),
      "payments_single_booking",
    );
  });

  test("rejects a non-positive amount", async () => {
    await expectConstraint(
      db.insert(payments).values({ ...payment(), amountMinor: 0, description: "x" }),
      "payments_amount_positive",
    );
  });
});
