import { field, isTime, isZone, ZONE_ERROR } from "@/lib/formField";
import { activityCategories } from "@/lib/schema";
import { zonedInstant } from "@/lib/zonedInstant";

export type ActivityInput = {
  title: string;
  category: (typeof activityCategories)[number];
  startsAt: Date;
  zone: string;
};

export type ActivityInputErrors = Partial<Record<"title" | "category" | "time" | "zone", string>>;

/** Validates the activity form for a given trip day (`YYYY-MM-DD`); returns the storable fields or per-field errors. */
export function parseActivityInput(
  formData: FormData,
  date: string,
): { data: ActivityInput; errors?: undefined } | { data?: undefined; errors: ActivityInputErrors } {
  const title = field(formData, "title");
  const category = field(formData, "category") as ActivityInput["category"];
  const time = field(formData, "time");
  const zone = field(formData, "zone");

  const errors: ActivityInputErrors = {};
  if (!title) errors.title = "Title is required.";
  if (!activityCategories.includes(category)) errors.category = "Choose a category.";
  if (!isTime(time)) errors.time = "Enter a valid time.";
  if (!isZone(zone)) errors.zone = ZONE_ERROR;

  if (Object.keys(errors).length) return { errors };
  return { data: { title, category, startsAt: new Date(zonedInstant(date, time, zone)), zone } };
}
