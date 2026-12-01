import BusinessError from "@domain/entities/errors/common/BusinessError";

// The owner of a recurring transaction cannot change (422, fix 5).
class RecurringOwnerLocked extends BusinessError {
  constructor() {
    super();
    this.name = "RecurringOwnerLocked";
  }
}

export default RecurringOwnerLocked;
