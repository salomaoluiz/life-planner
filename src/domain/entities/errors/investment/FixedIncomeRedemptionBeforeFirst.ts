import BusinessError from "@domain/entities/errors/common/BusinessError";

// Fix 18: a redemption dated before the first contribution (422 REDEMPTION_BEFORE_FIRST_CONTRIBUTION).
class FixedIncomeRedemptionBeforeFirst extends BusinessError {
  firstContribution: null | string;

  constructor(firstContribution?: null | string) {
    super();
    this.name = "FixedIncomeRedemptionBeforeFirst";
    this.firstContribution = firstContribution ?? null;
  }
}

export default FixedIncomeRedemptionBeforeFirst;
