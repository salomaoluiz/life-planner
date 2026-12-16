import { BusinessError } from "@domain/entities/errors/common";
import { ConfirmErrorCode } from "@domain/entities/travel/TripClosingEntities";

// Spec 163 FR 12: the bulk confirm is all or nothing; the rows that failed carry a code.
class ConfirmItemsInvalid extends BusinessError {
  readonly errors: { code: ConfirmErrorCode; id: string }[];

  constructor(errors: { code: ConfirmErrorCode; id: string }[]) {
    super();
    this.errors = errors;
    this.name = "ConfirmItemsInvalid";
  }
}

export default ConfirmItemsInvalid;
