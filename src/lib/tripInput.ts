export type TripInput = {
  name: string;
  startDate: string;
  endDate: string;
  mainCurrency: string;
  notes: string | null;
};

export type TripInputErrors = Partial<Record<keyof TripInput, string>>;

const isRealDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const field = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
};

/** Validates raw trip form data; returns the storable trip or per-field error messages. */
export function parseTripInput(
  formData: FormData,
): { data: TripInput; errors?: undefined } | { data?: undefined; errors: TripInputErrors } {
  const name = field(formData, "name");
  const startDate = field(formData, "startDate");
  const endDate = field(formData, "endDate");
  const mainCurrency = field(formData, "mainCurrency").toUpperCase();
  const notes = field(formData, "notes") || null;

  const errors: TripInputErrors = {};
  if (!name) errors.name = "Name is required.";
  if (!isRealDate(startDate)) errors.startDate = "Enter a valid start date.";
  if (!isRealDate(endDate)) errors.endDate = "Enter a valid end date.";
  else if (!errors.startDate && endDate < startDate) errors.endDate = "End date must not be before the start date.";
  if (!/^[A-Z]{3}$/.test(mainCurrency)) errors.mainCurrency = "Use a 3-letter currency code, e.g. EUR.";

  if (Object.keys(errors).length) return { errors };
  return { data: { name, startDate, endDate, mainCurrency, notes } };
}
