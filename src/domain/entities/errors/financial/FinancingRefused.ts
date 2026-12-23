import BusinessError from "@domain/entities/errors/common/BusinessError";

// A 422 of the financing routes (spec 167 §7); `reason` is the API code when the message names one.
type FinancingRefusedCode =
  | "FINANCING_ACCOUNT_INVALID"
  | "FINANCING_CATEGORY_INVALID"
  | "FINANCING_DATE_IN_FUTURE"
  | "FINANCING_INSTALLMENT_TOO_LOW"
  | "FINANCING_PAID_OFF"
  | "FINANCING_TERM_INVALID"
  | "UNKNOWN";

class FinancingRefused extends BusinessError {
  reason: FinancingRefusedCode;

  constructor(reason: FinancingRefusedCode = "UNKNOWN") {
    super();
    this.name = "FinancingRefused";
    this.reason = reason;
  }
}

export type { FinancingRefusedCode };
export default FinancingRefused;
