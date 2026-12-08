import { sql, type SQL } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
  type AnySQLiteColumn,
} from "drizzle-orm/sqlite-core";

export const activityCategories = ["sight", "food", "tour", "transport", "shopping", "other"] as const;
export const activityStatuses = ["idea", "planned", "booked", "done"] as const;
export const paymentCategories = ["flight", "lodging", "food", "transport", "activity", "shopping", "other"] as const;
export const paymentMethods = ["card", "cash", "transfer", "other"] as const;
export const fxSources = ["auto", "manual"] as const;

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const tripId = () =>
  text("trip_id")
    .notNull()
    .references(() => trips.id, { onDelete: "cascade" });
const instant = (name: string) => integer(name, { mode: "timestamp_ms" });

const oneOf = (column: AnySQLiteColumn, values: readonly string[]) =>
  sql`${column} in (${sql.raw(values.map((v) => `'${v}'`).join(", "))})`;
const isCurrency = (column: AnySQLiteColumn) => sql`length(${column}) = 3 and ${column} = upper(${column})`;
const isIsoDate = (column: AnySQLiteColumn) => sql`${column} glob '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'`;
const bothOrNeither = (a: AnySQLiteColumn, b: AnySQLiteColumn): SQL => sql`(${a} is null) = (${b} is null)`;

const bookingPrice = () => ({
  totalMinor: integer("total_minor"),
  currency: text("currency"),
});
const bookingPriceChecks = (
  table: string,
  t: { totalMinor: AnySQLiteColumn; currency: AnySQLiteColumn },
) => [
  check(`${table}_price_pair`, bothOrNeither(t.totalMinor, t.currency)),
  check(`${table}_total_non_negative`, sql`${t.totalMinor} >= 0`),
  check(`${table}_currency_code`, isCurrency(t.currency)),
];

/** A trip; everything else belongs to exactly one trip and is deleted with it. */
export const trips = sqliteTable(
  "trips",
  {
    id: id(),
    name: text("name").notNull(),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(),
    mainCurrency: text("main_currency").notNull(),
    notes: text("notes"),
  },
  (t) => [
    check("trips_start_date_format", isIsoDate(t.startDate)),
    check("trips_end_date_format", isIsoDate(t.endDate)),
    check("trips_dates_ordered", sql`${t.endDate} >= ${t.startDate}`),
    check("trips_main_currency_code", isCurrency(t.mainCurrency)),
  ],
);

/** The ordered cities of a trip's itinerary. */
export const tripDestinations = sqliteTable(
  "trip_destinations",
  {
    id: id(),
    tripId: tripId(),
    city: text("city").notNull(),
    countryCode: text("country_code").notNull(),
    position: integer("position").notNull(),
  },
  (t) => [
    uniqueIndex("trip_destinations_trip_position").on(t.tripId, t.position),
    check("trip_destinations_country_code", sql`length(${t.countryCode}) = 2 and ${t.countryCode} = upper(${t.countryCode})`),
    check("trip_destinations_position_non_negative", sql`${t.position} >= 0`),
  ],
);

/** One flight leg; connections are separate rows. */
export const flights = sqliteTable(
  "flights",
  {
    id: id(),
    tripId: tripId(),
    airline: text("airline").notNull(),
    flightNumber: text("flight_number"),
    originAirport: text("origin_airport").notNull(),
    destinationAirport: text("destination_airport").notNull(),
    departsAt: instant("departs_at").notNull(),
    departsZone: text("departs_zone").notNull(),
    arrivesAt: instant("arrives_at").notNull(),
    arrivesZone: text("arrives_zone").notNull(),
    terminal: text("terminal"),
    gate: text("gate"),
    seat: text("seat"),
    confirmationCode: text("confirmation_code"),
    ...bookingPrice(),
    notes: text("notes"),
  },
  (t) => [
    index("flights_trip_id").on(t.tripId),
    check("flights_origin_iata", sql`length(${t.originAirport}) = 3`),
    check("flights_destination_iata", sql`length(${t.destinationAirport}) = 3`),
    check("flights_times_ordered", sql`${t.arrivesAt} > ${t.departsAt}`),
    ...bookingPriceChecks("flights", t),
  ],
);

/** A hotel or other stay; check-in and check-out share one zone. */
export const lodgings = sqliteTable(
  "lodgings",
  {
    id: id(),
    tripId: tripId(),
    name: text("name").notNull(),
    address: text("address"),
    checkInAt: instant("check_in_at").notNull(),
    checkOutAt: instant("check_out_at").notNull(),
    zone: text("zone").notNull(),
    confirmationCode: text("confirmation_code"),
    bookingSource: text("booking_source"),
    contact: text("contact"),
    ...bookingPrice(),
    notes: text("notes"),
  },
  (t) => [
    index("lodgings_trip_id").on(t.tripId),
    check("lodgings_times_ordered", sql`${t.checkOutAt} > ${t.checkInAt}`),
    ...bookingPriceChecks("lodgings", t),
  ],
);

/** A thing to do; without `startsAt` it is a wishlist item. */
export const activities = sqliteTable(
  "activities",
  {
    id: id(),
    tripId: tripId(),
    destinationId: text("destination_id").references(() => tripDestinations.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    category: text("category", { enum: activityCategories }).notNull(),
    status: text("status", { enum: activityStatuses }).notNull().default("idea"),
    address: text("address"),
    link: text("link"),
    startsAt: instant("starts_at"),
    endsAt: instant("ends_at"),
    zone: text("zone"),
    ...bookingPrice(),
    notes: text("notes"),
  },
  (t) => [
    index("activities_trip_id").on(t.tripId),
    index("activities_destination_id").on(t.destinationId),
    check("activities_category", oneOf(t.category, activityCategories)),
    check("activities_status", oneOf(t.status, activityStatuses)),
    check("activities_zone_with_start", sql`${t.startsAt} is null or ${t.zone} is not null`),
    check("activities_end_needs_start", sql`${t.endsAt} is null or ${t.startsAt} is not null`),
    check("activities_times_ordered", sql`${t.endsAt} is null or ${t.endsAt} >= ${t.startsAt}`),
    ...bookingPriceChecks("activities", t),
  ],
);

/**
 * Money spent, linked to at most one booking or standalone (needs a description).
 * `mainAmountMinor` is the amount in the trip's main currency, fixed when recorded.
 */
export const payments = sqliteTable(
  "payments",
  {
    id: id(),
    tripId: tripId(),
    flightId: text("flight_id").references(() => flights.id, { onDelete: "cascade" }),
    lodgingId: text("lodging_id").references(() => lodgings.id, { onDelete: "cascade" }),
    activityId: text("activity_id").references(() => activities.id, { onDelete: "cascade" }),
    amountMinor: integer("amount_minor").notNull(),
    currency: text("currency").notNull(),
    mainAmountMinor: integer("main_amount_minor").notNull(),
    fxSource: text("fx_source", { enum: fxSources }).notNull(),
    paidAt: instant("paid_at").notNull(),
    zone: text("zone").notNull(),
    method: text("method", { enum: paymentMethods }).notNull(),
    category: text("category", { enum: paymentCategories }).notNull(),
    description: text("description"),
    notes: text("notes"),
  },
  (t) => [
    index("payments_trip_id").on(t.tripId),
    index("payments_flight_id").on(t.flightId),
    index("payments_lodging_id").on(t.lodgingId),
    index("payments_activity_id").on(t.activityId),
    check("payments_amount_positive", sql`${t.amountMinor} > 0`),
    check("payments_main_amount_positive", sql`${t.mainAmountMinor} > 0`),
    check("payments_currency_code", isCurrency(t.currency)),
    check("payments_fx_source", oneOf(t.fxSource, fxSources)),
    check("payments_method", oneOf(t.method, paymentMethods)),
    check("payments_category", oneOf(t.category, paymentCategories)),
    check(
      "payments_single_booking",
      sql`(${t.flightId} is not null) + (${t.lodgingId} is not null) + (${t.activityId} is not null) <= 1`,
    ),
    check(
      "payments_standalone_described",
      sql`${t.flightId} is not null or ${t.lodgingId} is not null or ${t.activityId} is not null or ${t.description} is not null`,
    ),
  ],
);
