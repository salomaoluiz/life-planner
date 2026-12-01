import BusinessError from "@domain/entities/errors/common/BusinessError";

// A row managed by another module changes only through it (422 EXTERNALLY_LOCKED, spec 107).
class FinanceRowExternallyLocked extends BusinessError {
  constructor() {
    super();
    this.name = "FinanceRowExternallyLocked";
  }
}

export default FinanceRowExternallyLocked;
