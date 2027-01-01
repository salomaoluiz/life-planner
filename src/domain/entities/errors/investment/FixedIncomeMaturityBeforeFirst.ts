import BusinessError from "@domain/entities/errors/common/BusinessError";

// Fix 18: the maturity is not after the first contribution (422 MATURITY_BEFORE_FIRST_CONTRIBUTION).
class FixedIncomeMaturityBeforeFirst extends BusinessError {
  firstContribution: null | string;

  constructor(firstContribution?: null | string) {
    super();
    this.name = "FixedIncomeMaturityBeforeFirst";
    this.firstContribution = firstContribution ?? null;
  }
}

export default FixedIncomeMaturityBeforeFirst;
