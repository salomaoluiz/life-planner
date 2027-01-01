import BusinessError from "@domain/entities/errors/common/BusinessError";

// Fix 18: a contribution dated after the maturity (422 CONTRIBUTION_AFTER_MATURITY).
class FixedIncomeContributionAfterMaturity extends BusinessError {
  maturityDate: null | string;

  constructor(maturityDate?: null | string) {
    super();
    this.name = "FixedIncomeContributionAfterMaturity";
    this.maturityDate = maturityDate ?? null;
  }
}

export default FixedIncomeContributionAfterMaturity;
