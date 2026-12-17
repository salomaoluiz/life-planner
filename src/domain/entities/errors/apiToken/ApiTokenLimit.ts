import BusinessError from "@domain/entities/errors/common/BusinessError";

// At most 10 active tokens per user (422 TOKEN_LIMIT, spec 165 FR 19).
class ApiTokenLimit extends BusinessError {
  constructor() {
    super();
    this.name = "ApiTokenLimit";
  }
}

export default ApiTokenLimit;
