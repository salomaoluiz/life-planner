import BusinessError from "@domain/entities/errors/common/BusinessError";
import { TripIdeaBlocker } from "@domain/entities/travel/TripEntities";

// Spec 164 FR 18: going back to an idea answers 409 with the counts of the rows that block it.
class TripHasDatedData extends BusinessError {
  readonly blockers: TripIdeaBlocker[];

  constructor(blockers: TripIdeaBlocker[]) {
    super();
    this.blockers = blockers;
    this.name = "TripHasDatedData";
  }
}

export default TripHasDatedData;
