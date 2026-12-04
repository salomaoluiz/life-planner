import BusinessError from "@domain/entities/errors/common/BusinessError";

// Spec 143 section 7: a trip rule answers 422 with a code (`TRIP_DATES_INVALID`, `TRAVELER_NOT_MEMBER`, ...).
class TripRefused extends BusinessError {
  readonly tripCode: string;

  constructor(code: string) {
    super();
    this.tripCode = code;
    this.name = "TripRefused";
  }
}

export default TripRefused;
