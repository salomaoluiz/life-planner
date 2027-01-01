import BusinessError from "@domain/entities/errors/common/BusinessError";

// Fix 18: the adjustment date is outside first contribution and maturity (422 ADJUSTMENT_OUT_OF_RANGE).
class FixedIncomeAdjustmentOutOfRange extends BusinessError {
  firstContribution: null | string;
  maturityDate: null | string;

  constructor(firstContribution?: null | string, maturityDate?: null | string) {
    super();
    this.name = "FixedIncomeAdjustmentOutOfRange";
    this.firstContribution = firstContribution ?? null;
    this.maturityDate = maturityDate ?? null;
  }
}

export default FixedIncomeAdjustmentOutOfRange;
