import BusinessError from "@domain/entities/errors/common/BusinessError";

// Fix 18: the first rate starts after the first contribution (422 FIRST_RATE_AFTER_FIRST_CONTRIBUTION).
class FixedIncomeFirstRateAfterFirst extends BusinessError {
  firstContribution: null | string;

  constructor(firstContribution?: null | string) {
    super();
    this.name = "FixedIncomeFirstRateAfterFirst";
    this.firstContribution = firstContribution ?? null;
  }
}

export default FixedIncomeFirstRateAfterFirst;
