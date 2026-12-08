import { expect, test } from "vitest";
import { parseLodgingInput } from "./lodgingInput";

const form = (values: Record<string, string>) => {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
};

const valid = { name: " Hotel Avenida ", checkInTime: "15:00", checkOutDate: "2027-01-12", checkOutTime: "11:00", zone: "Europe/Lisbon" };

test("accepts a valid stay", () => {
  expect(parseLodgingInput(form(valid), "2027-01-10").data).toEqual({
    name: "Hotel Avenida",
    address: null,
    checkInAt: new Date("2027-01-10T15:00:00Z"),
    checkOutAt: new Date("2027-01-12T11:00:00Z"),
    zone: "Europe/Lisbon",
    confirmationCode: null,
  });
});

test("rejects check-out not after check-in", () => {
  expect(parseLodgingInput(form({ ...valid, checkOutDate: "2027-01-10", checkOutTime: "15:00" }), "2027-01-10").errors).toEqual({
    checkOutTime: "Check-out must be after check-in.",
  });
});

test("rejects missing name and unknown zone", () => {
  const { errors } = parseLodgingInput(form({ ...valid, name: "", zone: "Mars/Base" }), "2027-01-10");
  expect(Object.keys(errors ?? {}).sort()).toEqual(["name", "zone"]);
});
