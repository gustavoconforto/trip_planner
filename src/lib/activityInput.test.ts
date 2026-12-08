import { expect, test } from "vitest";
import { parseActivityInput } from "./activityInput";

const form = (values: Record<string, string>) => {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
};

const valid = { title: " Belém Tower ", category: "sight", time: "10:00", zone: "Europe/Lisbon" };

test("accepts a valid activity as a UTC instant plus zone", () => {
  expect(parseActivityInput(form(valid), "2027-01-10").data).toEqual({
    title: "Belém Tower",
    category: "sight",
    startsAt: new Date(Date.UTC(2027, 0, 10, 10)),
    zone: "Europe/Lisbon",
  });
});

test("reports each invalid field", () => {
  const { errors } = parseActivityInput(form({ title: "", category: "x", time: "25:00", zone: "Mars/Base" }), "2027-01-10");
  expect(Object.keys(errors ?? {}).sort()).toEqual(["category", "time", "title", "zone"]);
});

test("rejects an unknown zone", () => {
  expect(parseActivityInput(form({ ...valid, zone: "Mars/Base" }), "2027-01-10").errors?.zone).toBeDefined();
});
