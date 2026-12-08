import { expect, test } from "vitest";
import { isRealDate, isTime, isZone } from "./formField";

test("validates dates, times and zones", () => {
  expect([isRealDate("2027-02-30"), isRealDate("2027-02-28")]).toEqual([false, true]);
  expect([isTime("24:00"), isTime("23:59")]).toEqual([false, true]);
  expect([isZone(""), isZone("Mars/Base"), isZone("Europe/Lisbon")]).toEqual([false, false, true]);
});
