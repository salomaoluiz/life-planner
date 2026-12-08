import BusinessError from "@domain/entities/errors/common/BusinessError";

// Spec 143 section 7: a trip rule answers 422 with a code (`TRIP_DATES_INVALID`, `TRAVELER_NOT_MEMBER`, ...).
class TripRefused extends BusinessError {
  // Numbers the app shows (spec 152: the size limit, the booking limit, the used and the limit of the quota).
  readonly details: Record<string, number>;
  readonly tripCode: string;

  constructor(code: string, details: Record<string, number> = {}) {
    super();
    this.details = details;
    this.tripCode = code;
    this.name = "TripRefused";
  }
}

export default TripRefused;
