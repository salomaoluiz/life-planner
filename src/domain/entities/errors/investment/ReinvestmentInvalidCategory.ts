import BusinessError from "@domain/entities/errors/common/BusinessError";

// The default category must be an active expense category of the owner (422 INVALID_CATEGORY, spec 165 FR 10).
class ReinvestmentInvalidCategory extends BusinessError {
  constructor() {
    super();
    this.name = "ReinvestmentInvalidCategory";
  }
}

export default ReinvestmentInvalidCategory;
