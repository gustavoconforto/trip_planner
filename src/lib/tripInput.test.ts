import { expect, test } from "vitest";
import { parseTripInput } from "./tripInput";

const form = (values: Record<string, string>) => {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
};

const valid = { name: " Lisbon ", startDate: "2027-03-01", endDate: "2027-03-08", mainCurrency: "eur", notes: "" };

test("accepts a valid trip, trimming and normalising", () => {
  expect(parseTripInput(form(valid)).data).toEqual({
    name: "Lisbon",
    startDate: "2027-03-01",
    endDate: "2027-03-08",
    mainCurrency: "EUR",
    notes: null,
  });
});

test("rejects missing name, bad currency and impossible dates", () => {
  const { errors } = parseTripInput(form({ ...valid, name: " ", mainCurrency: "EURO", startDate: "2027-02-30" }));
  expect(Object.keys(errors ?? {}).sort()).toEqual(["mainCurrency", "name", "startDate"]);
});

test("rejects an end date before the start date", () => {
  const { errors } = parseTripInput(form({ ...valid, endDate: "2027-02-28" }));
  expect(errors).toEqual({ endDate: "End date must not be before the start date." });
});
