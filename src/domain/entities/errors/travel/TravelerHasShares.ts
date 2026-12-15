import BusinessError from "@domain/entities/errors/common/BusinessError";
import { TravelerSharesUsage } from "@domain/entities/travel/TripSplitEntities";

// Spec 159 FR 27: removing travelers who are in a split answers 409; the form shows them and asks to redistribute.
class TravelerHasShares extends BusinessError {
  readonly travelers: TravelerSharesUsage[];

  constructor(travelers: TravelerSharesUsage[]) {
    super();
    this.travelers = travelers;
    this.name = "TravelerHasShares";
  }
}

export default TravelerHasShares;
