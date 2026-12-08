CREATE TABLE `activities` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`destination_id` text,
	`title` text NOT NULL,
	`category` text NOT NULL,
	`status` text DEFAULT 'idea' NOT NULL,
	`address` text,
	`link` text,
	`starts_at` integer,
	`ends_at` integer,
	`zone` text,
	`total_minor` integer,
	`currency` text,
	`notes` text,
	FOREIGN KEY (`trip_id`) REFERENCES `trips`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`destination_id`) REFERENCES `trip_destinations`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "activities_category" CHECK("activities"."category" in ('sight', 'food', 'tour', 'transport', 'shopping', 'other')),
	CONSTRAINT "activities_status" CHECK("activities"."status" in ('idea', 'planned', 'booked', 'done')),
	CONSTRAINT "activities_zone_with_start" CHECK("activities"."starts_at" is null or "activities"."zone" is not null),
	CONSTRAINT "activities_end_needs_start" CHECK("activities"."ends_at" is null or "activities"."starts_at" is not null),
	CONSTRAINT "activities_times_ordered" CHECK("activities"."ends_at" is null or "activities"."ends_at" >= "activities"."starts_at"),
	CONSTRAINT "activities_price_pair" CHECK(("activities"."total_minor" is null) = ("activities"."currency" is null)),
	CONSTRAINT "activities_total_non_negative" CHECK("activities"."total_minor" >= 0),
	CONSTRAINT "activities_currency_code" CHECK(length("activities"."currency") = 3 and "activities"."currency" = upper("activities"."currency"))
);
--> statement-breakpoint
CREATE INDEX `activities_trip_id` ON `activities` (`trip_id`);--> statement-breakpoint
CREATE INDEX `activities_destination_id` ON `activities` (`destination_id`);--> statement-breakpoint
CREATE TABLE `flights` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`airline` text NOT NULL,
	`flight_number` text,
	`origin_airport` text NOT NULL,
	`destination_airport` text NOT NULL,
	`departs_at` integer NOT NULL,
	`departs_zone` text NOT NULL,
	`arrives_at` integer NOT NULL,
	`arrives_zone` text NOT NULL,
	`terminal` text,
	`gate` text,
	`seat` text,
	`confirmation_code` text,
	`total_minor` integer,
	`currency` text,
	`notes` text,
	FOREIGN KEY (`trip_id`) REFERENCES `trips`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "flights_origin_iata" CHECK(length("flights"."origin_airport") = 3),
	CONSTRAINT "flights_destination_iata" CHECK(length("flights"."destination_airport") = 3),
	CONSTRAINT "flights_times_ordered" CHECK("flights"."arrives_at" > "flights"."departs_at"),
	CONSTRAINT "flights_price_pair" CHECK(("flights"."total_minor" is null) = ("flights"."currency" is null)),
	CONSTRAINT "flights_total_non_negative" CHECK("flights"."total_minor" >= 0),
	CONSTRAINT "flights_currency_code" CHECK(length("flights"."currency") = 3 and "flights"."currency" = upper("flights"."currency"))
);
--> statement-breakpoint
CREATE INDEX `flights_trip_id` ON `flights` (`trip_id`);--> statement-breakpoint
CREATE TABLE `lodgings` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`name` text NOT NULL,
	`address` text,
	`check_in_at` integer NOT NULL,
	`check_out_at` integer NOT NULL,
	`zone` text NOT NULL,
	`confirmation_code` text,
	`booking_source` text,
	`contact` text,
	`total_minor` integer,
	`currency` text,
	`notes` text,
	FOREIGN KEY (`trip_id`) REFERENCES `trips`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "lodgings_times_ordered" CHECK("lodgings"."check_out_at" > "lodgings"."check_in_at"),
	CONSTRAINT "lodgings_price_pair" CHECK(("lodgings"."total_minor" is null) = ("lodgings"."currency" is null)),
	CONSTRAINT "lodgings_total_non_negative" CHECK("lodgings"."total_minor" >= 0),
	CONSTRAINT "lodgings_currency_code" CHECK(length("lodgings"."currency") = 3 and "lodgings"."currency" = upper("lodgings"."currency"))
);
--> statement-breakpoint
CREATE INDEX `lodgings_trip_id` ON `lodgings` (`trip_id`);--> statement-breakpoint
CREATE TABLE `payments` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`flight_id` text,
	`lodging_id` text,
	`activity_id` text,
	`amount_minor` integer NOT NULL,
	`currency` text NOT NULL,
	`main_amount_minor` integer NOT NULL,
	`fx_source` text NOT NULL,
	`paid_at` integer NOT NULL,
	`zone` text NOT NULL,
	`method` text NOT NULL,
	`category` text NOT NULL,
	`description` text,
	`notes` text,
	FOREIGN KEY (`trip_id`) REFERENCES `trips`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`flight_id`) REFERENCES `flights`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lodging_id`) REFERENCES `lodgings`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`activity_id`) REFERENCES `activities`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "payments_amount_positive" CHECK("payments"."amount_minor" > 0),
	CONSTRAINT "payments_main_amount_positive" CHECK("payments"."main_amount_minor" > 0),
	CONSTRAINT "payments_currency_code" CHECK(length("payments"."currency") = 3 and "payments"."currency" = upper("payments"."currency")),
	CONSTRAINT "payments_fx_source" CHECK("payments"."fx_source" in ('auto', 'manual')),
	CONSTRAINT "payments_method" CHECK("payments"."method" in ('card', 'cash', 'transfer', 'other')),
	CONSTRAINT "payments_category" CHECK("payments"."category" in ('flight', 'lodging', 'food', 'transport', 'activity', 'shopping', 'other')),
	CONSTRAINT "payments_single_booking" CHECK(("payments"."flight_id" is not null) + ("payments"."lodging_id" is not null) + ("payments"."activity_id" is not null) <= 1),
	CONSTRAINT "payments_standalone_described" CHECK("payments"."flight_id" is not null or "payments"."lodging_id" is not null or "payments"."activity_id" is not null or "payments"."description" is not null)
);
--> statement-breakpoint
CREATE INDEX `payments_trip_id` ON `payments` (`trip_id`);--> statement-breakpoint
CREATE INDEX `payments_flight_id` ON `payments` (`flight_id`);--> statement-breakpoint
CREATE INDEX `payments_lodging_id` ON `payments` (`lodging_id`);--> statement-breakpoint
CREATE INDEX `payments_activity_id` ON `payments` (`activity_id`);--> statement-breakpoint
CREATE TABLE `trip_destinations` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`city` text NOT NULL,
	`country_code` text NOT NULL,
	`position` integer NOT NULL,
	FOREIGN KEY (`trip_id`) REFERENCES `trips`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "trip_destinations_country_code" CHECK(length("trip_destinations"."country_code") = 2 and "trip_destinations"."country_code" = upper("trip_destinations"."country_code")),
	CONSTRAINT "trip_destinations_position_non_negative" CHECK("trip_destinations"."position" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `trip_destinations_trip_position` ON `trip_destinations` (`trip_id`,`position`);--> statement-breakpoint
CREATE TABLE `trips` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`main_currency` text NOT NULL,
	`notes` text,
	CONSTRAINT "trips_start_date_format" CHECK("trips"."start_date" glob '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
	CONSTRAINT "trips_end_date_format" CHECK("trips"."end_date" glob '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
	CONSTRAINT "trips_dates_ordered" CHECK("trips"."end_date" >= "trips"."start_date"),
	CONSTRAINT "trips_main_currency_code" CHECK(length("trips"."main_currency") = 3 and "trips"."main_currency" = upper("trips"."main_currency"))
);
