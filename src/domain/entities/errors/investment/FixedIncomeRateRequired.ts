import BusinessError from "@domain/entities/errors/common/BusinessError";

// Fix 18: the calculated title rule refused the action (422).
class FixedIncomeRateRequired extends BusinessError {
  constructor() {
    super();
    this.name = "FixedIncomeRateRequired";
  }
}

export default FixedIncomeRateRequired;
