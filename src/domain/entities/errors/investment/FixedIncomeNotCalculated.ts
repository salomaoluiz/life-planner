import BusinessError from "@domain/entities/errors/common/BusinessError";

// Fix 18: the calculated title rule refused the action (422).
class FixedIncomeNotCalculated extends BusinessError {
  constructor() {
    super();
    this.name = "FixedIncomeNotCalculated";
  }
}

export default FixedIncomeNotCalculated;
