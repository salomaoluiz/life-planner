import BusinessError from "@domain/entities/errors/common/BusinessError";

// Fix 18: the grace date is outside first contribution and maturity (422 GRACE_DATE_OUT_OF_RANGE).
class FixedIncomeGraceDateOutOfRange extends BusinessError {
  firstContribution: null | string;
  maturityDate: null | string;

  constructor(firstContribution?: null | string, maturityDate?: null | string) {
    super();
    this.name = "FixedIncomeGraceDateOutOfRange";
    this.firstContribution = firstContribution ?? null;
    this.maturityDate = maturityDate ?? null;
  }
}

export default FixedIncomeGraceDateOutOfRange;
