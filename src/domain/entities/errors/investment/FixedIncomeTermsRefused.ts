import BusinessError from "@domain/entities/errors/common/BusinessError";

export type FixedIncomeTermsRefusedCode =
  | "BRL_ONLY"
  | "CONTRIBUTION_REQUIRED"
  | "NOT_FIXED_INCOME";

// Fix 18: the terms of a calculated title were refused for a reason with no date (422).
class FixedIncomeTermsRefused extends BusinessError {
  reason: FixedIncomeTermsRefusedCode;

  constructor(reason: FixedIncomeTermsRefusedCode) {
    super();
    this.name = "FixedIncomeTermsRefused";
    this.reason = reason;
  }
}

export default FixedIncomeTermsRefused;
