import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { lookupFlight, normalizeFlightNumber } from "./flightLookup";

const flight = {
  airline: { name: "TAP Air Portugal" },
  departure: { airport: { iata: "LIS", timeZone: "Europe/Lisbon" }, scheduledTime: { local: "2027-01-10 22:00+00:00" } },
  arrival: { airport: { iata: "GRU", timeZone: "America/Sao_Paulo" }, scheduledTime: { local: "2027-01-11 05:00-03:00" } },
};

const respond = (body: unknown, status = 200) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));

beforeEach(() => vi.stubEnv("AERODATABOX_API_KEY", "test-key"));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("normalizes flight numbers and rejects malformed ones", () => {
  expect(normalizeFlightNumber(" tp 123 ")).toBe("TP123");
  expect(normalizeFlightNumber("123")).toBeNull();
  expect(normalizeFlightNumber("TP")).toBeNull();
});

test("maps the provider response to form values", async () => {
  respond([flight]);
  expect(await lookupFlight("TP123", "2027-01-10")).toEqual({
    airline: "TAP Air Portugal",
    originAirport: "LIS",
    destinationAirport: "GRU",
    departureTime: "22:00",
    departsZone: "Europe/Lisbon",
    arrivalDate: "2027-01-11",
    arrivalTime: "05:00",
    arrivesZone: "America/Sao_Paulo",
  });
});

test("returns null when no flight departs on that date or the provider has none", async () => {
  respond([flight]);
  expect(await lookupFlight("TP123", "2027-01-12")).toBeNull();
  respond({}, 404);
  expect(await lookupFlight("TP123", "2027-01-10")).toBeNull();
});

test("skips flights missing a zone or airport code", async () => {
  respond([{ ...flight, arrival: { ...flight.arrival, airport: { iata: "GRU" } } }]);
  expect(await lookupFlight("TP123", "2027-01-10")).toBeNull();
});

test("throws on provider errors and a missing key", async () => {
  respond({ message: "You are not subscribed to this API." }, 403);
  await expect(lookupFlight("TP123", "2027-01-10")).rejects.toThrow(/403.*not subscribed/);
  vi.stubEnv("AERODATABOX_API_KEY", "");
  await expect(lookupFlight("TP123", "2027-01-10")).rejects.toThrow("AERODATABOX_API_KEY");
});
