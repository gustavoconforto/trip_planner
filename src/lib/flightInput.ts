import { field, isRealDate, isTime, isZone, ZONE_ERROR } from "@/lib/formField";
import { zonedInstant } from "@/lib/zonedInstant";

export type FlightInput = {
  airline: string;
  flightNumber: string | null;
  originAirport: string;
  destinationAirport: string;
  departsAt: Date;
  departsZone: string;
  arrivesAt: Date;
  arrivesZone: string;
  confirmationCode: string | null;
};

export type FlightInputErrors = Partial<
  Record<
    "airline" | "originAirport" | "destinationAirport" | "departureTime" | "departsZone" | "arrivalDate" | "arrivalTime" | "arrivesZone",
    string
  >
>;

/** Validates the flight form; the departure date is the trip day (`YYYY-MM-DD`). */
export function parseFlightInput(
  formData: FormData,
  departureDate: string,
): { data: FlightInput; errors?: undefined } | { data?: undefined; errors: FlightInputErrors } {
  const airline = field(formData, "airline");
  const originAirport = field(formData, "originAirport").toUpperCase();
  const destinationAirport = field(formData, "destinationAirport").toUpperCase();
  const departureTime = field(formData, "departureTime");
  const departsZone = field(formData, "departsZone");
  const arrivalDate = field(formData, "arrivalDate");
  const arrivalTime = field(formData, "arrivalTime");
  const arrivesZone = field(formData, "arrivesZone");

  const errors: FlightInputErrors = {};
  if (!airline) errors.airline = "Airline is required.";
  if (!/^[A-Z]{3}$/.test(originAirport)) errors.originAirport = "Use a 3-letter IATA code, e.g. LIS.";
  if (!/^[A-Z]{3}$/.test(destinationAirport)) errors.destinationAirport = "Use a 3-letter IATA code, e.g. GRU.";
  if (!isTime(departureTime)) errors.departureTime = "Enter a valid time.";
  if (!isZone(departsZone)) errors.departsZone = ZONE_ERROR;
  if (!isRealDate(arrivalDate)) errors.arrivalDate = "Enter a valid date.";
  if (!isTime(arrivalTime)) errors.arrivalTime = "Enter a valid time.";
  if (!isZone(arrivesZone)) errors.arrivesZone = ZONE_ERROR;
  if (Object.keys(errors).length) return { errors };

  const departsAt = new Date(zonedInstant(departureDate, departureTime, departsZone));
  const arrivesAt = new Date(zonedInstant(arrivalDate, arrivalTime, arrivesZone));
  if (arrivesAt <= departsAt) return { errors: { arrivalTime: "Arrival must be after departure." } };

  return {
    data: {
      airline,
      flightNumber: field(formData, "flightNumber") || null,
      originAirport,
      destinationAirport,
      departsAt,
      departsZone,
      arrivesAt,
      arrivesZone,
      confirmationCode: field(formData, "confirmationCode") || null,
    },
  };
}
