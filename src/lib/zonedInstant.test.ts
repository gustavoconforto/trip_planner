import { expect, test } from "vitest";
import { zonedInstant } from "./zonedInstant";

test("converts local wall time to a UTC instant for the zone", () => {
  expect(new Date(zonedInstant("2027-01-10", "10:00", "Europe/Lisbon")).toISOString()).toBe("2027-01-10T10:00:00.000Z");
  expect(new Date(zonedInstant("2027-07-01", "10:00", "Europe/Lisbon")).toISOString()).toBe("2027-07-01T09:00:00.000Z");
  expect(new Date(zonedInstant("2027-03-01", "10:00", "America/Sao_Paulo")).toISOString()).toBe("2027-03-01T13:00:00.000Z");
});

test("throws for an unknown zone", () => {
  expect(() => zonedInstant("2027-01-10", "10:00", "Mars/Base")).toThrow(RangeError);
});
