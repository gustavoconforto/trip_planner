import { expect, test } from "vitest";
import { parseFlightInput } from "./flightInput";

const form = (values: Record<string, string>) => {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
};

const valid = {
  airline: " TAP ",
  flightNumber: "",
  originAirport: "lis",
  destinationAirport: "GRU",
  departureTime: "22:00",
  departsZone: "Europe/Lisbon",
  arrivalDate: "2027-01-11",
  arrivalTime: "05:00",
  arrivesZone: "America/Sao_Paulo",
};

test("accepts a valid flight with per-end zones", () => {
  expect(parseFlightInput(form(valid), "2027-01-10").data).toMatchObject({
    airline: "TAP",
    flightNumber: null,
    originAirport: "LIS",
    departsAt: new Date("2027-01-10T22:00:00Z"),
    arrivesAt: new Date("2027-01-11T08:00:00Z"),
  });
});

test("rejects bad codes and a missing airline", () => {
  const { errors } = parseFlightInput(form({ ...valid, airline: "", originAirport: "LISB" }), "2027-01-10");
  expect(Object.keys(errors ?? {}).sort()).toEqual(["airline", "originAirport"]);
});

test("rejects arrival not after departure", () => {
  expect(parseFlightInput(form({ ...valid, arrivalDate: "2027-01-10", arrivalTime: "19:00" }), "2027-01-10").errors).toEqual({
    arrivalTime: "Arrival must be after departure.",
  });
});
