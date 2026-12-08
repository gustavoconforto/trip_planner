export type FormState<Errors> = { errors: Errors; values: Record<string, string> } | null;

/** Trimmed string value of a form field; empty when missing or a file. */
export const field = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
};

/** Submitted string fields, to refill the form after a validation error. */
export const formValues = (formData: FormData) =>
  Object.fromEntries([...formData].filter(([, v]) => typeof v === "string")) as Record<string, string>;

export const isRealDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

export const isTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

export const isZone = (zone: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return zone !== "";
  } catch {
    return false;
  }
};

export const ZONE_ERROR = "Use an IANA zone, e.g. Europe/Lisbon.";
