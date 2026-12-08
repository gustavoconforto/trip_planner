import { field, isRealDate, isTime, isZone, ZONE_ERROR } from "@/lib/formField";
import { zonedInstant } from "@/lib/zonedInstant";

export type LodgingInput = {
  name: string;
  address: string | null;
  checkInAt: Date;
  checkOutAt: Date;
  zone: string;
  confirmationCode: string | null;
};

export type LodgingInputErrors = Partial<Record<"name" | "checkInTime" | "checkOutDate" | "checkOutTime" | "zone", string>>;

/** Validates the lodging form; the check-in date is the trip day (`YYYY-MM-DD`). */
export function parseLodgingInput(
  formData: FormData,
  checkInDate: string,
): { data: LodgingInput; errors?: undefined } | { data?: undefined; errors: LodgingInputErrors } {
  const name = field(formData, "name");
  const checkInTime = field(formData, "checkInTime");
  const checkOutDate = field(formData, "checkOutDate");
  const checkOutTime = field(formData, "checkOutTime");
  const zone = field(formData, "zone");

  const errors: LodgingInputErrors = {};
  if (!name) errors.name = "Name is required.";
  if (!isTime(checkInTime)) errors.checkInTime = "Enter a valid time.";
  if (!isRealDate(checkOutDate)) errors.checkOutDate = "Enter a valid date.";
  if (!isTime(checkOutTime)) errors.checkOutTime = "Enter a valid time.";
  if (!isZone(zone)) errors.zone = ZONE_ERROR;
  if (Object.keys(errors).length) return { errors };

  const checkInAt = new Date(zonedInstant(checkInDate, checkInTime, zone));
  const checkOutAt = new Date(zonedInstant(checkOutDate, checkOutTime, zone));
  if (checkOutAt <= checkInAt) return { errors: { checkOutTime: "Check-out must be after check-in." } };

  return {
    data: {
      name,
      address: field(formData, "address") || null,
      checkInAt,
      checkOutAt,
      zone,
      confirmationCode: field(formData, "confirmationCode") || null,
    },
  };
}
