import BusinessError from "@domain/entities/errors/common/BusinessError";

// The default account must be an active account of the owner (422 INVALID_ACCOUNT, spec 165 FR 10).
class ReinvestmentInvalidAccount extends BusinessError {
  constructor() {
    super();
    this.name = "ReinvestmentInvalidAccount";
  }
}

export default ReinvestmentInvalidAccount;
