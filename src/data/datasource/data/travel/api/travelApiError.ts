import { ApiBusinessError, TripRefused } from "@domain/entities/errors";

import handleFinancialApiError from "../../financial/financialApiError";

const CODES = new Set([
  "COUNTRY_INVALID",
  "CURRENCY_NOT_SUPPORTED",
  "ICON_NOT_FOUND",
  "TRAVELER_DUPLICATED",
  "TRAVELER_NOT_MEMBER",
  "TRAVELERS_REQUIRED",
  "TRIP_DATES_INVALID",
  "TRIP_LINK_NOT_ALLOWED",
  "TRIP_OWNER_CHANGE_NOT_ALLOWED",
  "TRIP_STATUS_NOT_ALLOWED",
  "TRIP_TOO_LONG",
]);

// Spec 143 section 7: the trip rules answer 422 with a code; everything else is the common handling.
function handleTravelApiError(
  error: unknown,
  context: Record<string, unknown>,
  fields?: Record<string, unknown>,
): never {
  if (
    error instanceof ApiBusinessError &&
    (error.statusCode === 422 || error.statusCode === 409)
  ) {
    const code = error.body?.code;

    // Spec 144: a group linked meanwhile answers 409 `TRIP_LINK_CONFLICT`.
    if (
      typeof code === "string" &&
      (CODES.has(code) || code === "TRIP_LINK_CONFLICT")
    ) {
      throw new TripRefused(code);
    }
  }

  return handleFinancialApiError(error, context, { fields });
}

export default handleTravelApiError;
