import { expect, test } from "vitest";
import { tripDays } from "./tripDays";

test("lists each date inclusive, across a month boundary", () => {
  expect(tripDays("2027-02-27", "2027-03-01")).toEqual(["2027-02-27", "2027-02-28", "2027-03-01"]);
});

test("a one-day trip has one day", () => {
  expect(tripDays("2027-03-01", "2027-03-01")).toEqual(["2027-03-01"]);
});
