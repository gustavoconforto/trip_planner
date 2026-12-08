type Movement = {
  airport?: { iata?: string; timeZone?: string };
  scheduledTime?: { local?: string };
};

type FlightContract = { airline?: { name?: string }; departure?: Movement; arrival?: Movement };

export type FlightLookup = {
  airline: string;
  originAirport: string;
  destinationAirport: string;
  departureTime: string;
  departsZone: string;
  arrivalDate: string;
  arrivalTime: string;
  arrivesZone: string;
};

const LOCAL_TIME = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/;

function toLookup(flight: FlightContract): { departureDate: string; lookup: FlightLookup } | null {
  const { departure, arrival } = flight;
  const departs = LOCAL_TIME.exec(departure?.scheduledTime?.local ?? "");
  const arrives = LOCAL_TIME.exec(arrival?.scheduledTime?.local ?? "");
  const origin = departure?.airport;
  const destination = arrival?.airport;
  if (!departs || !arrives || !origin?.iata || !origin.timeZone || !destination?.iata || !destination.timeZone) return null;
  return {
    departureDate: departs[1],
    lookup: {
      airline: flight.airline?.name ?? "",
      originAirport: origin.iata,
      destinationAirport: destination.iata,
      departureTime: departs[2],
      departsZone: origin.timeZone,
      arrivalDate: arrives[1],
      arrivalTime: arrives[2],
      arrivesZone: destination.timeZone,
    },
  };
}

/** Uppercased flight number without spaces (e.g. `TP 123` → `TP123`); null when it isn't carrier code + digits. */
export function normalizeFlightNumber(value: string): string | null {
  const compact = value.replace(/\s+/g, "").toUpperCase();
  return /^(?:[A-Z][A-Z0-9]|\d[A-Z])\d{1,4}[A-Z]?$/.test(compact) ? compact : null;
}

/** Scheduled data for a flight departing on `date` (`YYYY-MM-DD`, origin local); null when not found. Throws when the provider is unreachable or unconfigured. Server-only: reads the API key. */
export async function lookupFlight(flightNumber: string, date: string): Promise<FlightLookup | null> {
  const key = process.env.AERODATABOX_API_KEY;
  if (!key) throw new Error("AERODATABOX_API_KEY is not set.");
  const url = `https://aerodatabox.p.rapidapi.com/flights/number/${encodeURIComponent(flightNumber)}/${date}?dateLocalRole=Departure`;
  const response = await fetch(url, {
    headers: { "x-rapidapi-key": key, "x-rapidapi-host": "aerodatabox.p.rapidapi.com" },
    cache: "no-store",
  });
  if (response.status === 204 || response.status === 404) return null;
  if (!response.ok) throw new Error(`Flight lookup failed (${response.status}): ${(await response.text()).slice(0, 300)}`);
  const flights = (await response.json()) as FlightContract[];
  return flights.map(toLookup).find((match) => match?.departureDate === date)?.lookup ?? null;
}
